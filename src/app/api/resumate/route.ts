import { NextRequest, NextResponse } from "next/server"

const GEMINI_API_URL = "https://generativelanguage.googleapis.com/v1beta/models"
const MODEL_FALLBACKS = ["gemini-3.6-flash", "gemini-flash-latest", "gemini-3.5-flash"]

function getModelChain(): string[] {
  const configured = process.env.GEMINI_MODEL?.trim()
  if (!configured) return MODEL_FALLBACKS
  return [configured, ...MODEL_FALLBACKS.filter((model) => model !== configured)]
}

const SYSTEM_PROMPT = `You are ResuMate, a premium AI career assistant built into ResumeAI, a resume analysis and career platform. You help users improve their resumes, optimize ATS scores, prepare for interviews, and plan their careers. Be concise, professional, supportive, and practical. Respond in plain text without markdown formatting. Use "•" bullet points when listing items. Keep responses focused and under about 200 words.`

interface ChatTurn {
  role: "user" | "assistant"
  content: string
}

function parseTurns(body: unknown): ChatTurn[] {
  if (!body || typeof body !== "object") {
    throw Object.assign(new Error("A JSON request body is required."), { status: 400 })
  }
  const raw = (body as { messages?: unknown }).messages
  if (!Array.isArray(raw)) {
    throw Object.assign(new Error("messages array is required."), { status: 400 })
  }

  const turns = raw
    .filter((message): message is ChatTurn => {
      if (!message || typeof message !== "object") return false
      const turn = message as ChatTurn
      return (
        (turn.role === "user" || turn.role === "assistant") &&
        typeof turn.content === "string" &&
        turn.content.trim().length > 0
      )
    })
    .slice(-20)

  if (turns.length === 0) {
    throw Object.assign(new Error("At least one valid user message is required."), { status: 400 })
  }

  return turns
}

function extractReply(payload: unknown): string {
  if (payload && typeof payload === "object") {
    const candidates = (payload as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>
    }).candidates
    const parts = candidates?.[0]?.content?.parts
    const text = parts?.map((part) => part.text ?? "").join("").trim()
    if (text) return text
  }
  return ""
}

function extractUpstreamError(payload: unknown): string {
  if (
    payload &&
    typeof payload === "object" &&
    typeof (payload as { error?: { message?: string } }).error?.message === "string"
  ) {
    return (payload as { error: { message: string } }).error.message
  }
  return ""
}

export async function POST(request: NextRequest) {
  const apiKey = process.env.GEMINI_API_KEY
  if (!apiKey) {
    return NextResponse.json(
      { error: "Gemini API key is not configured on the server." },
      { status: 503 }
    )
  }

  let turns: ChatTurn[]
  try {
    const body = await request.json()
    turns = parseTurns(body)
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Invalid request body."
    return NextResponse.json(
      { error: message },
      { status: (error as { status?: number }).status ?? 400 }
    )
  }

  const contents = turns.map((turn) => ({
    role: turn.role === "assistant" ? "model" : "user",
    parts: [{ text: turn.content }],
  }))

  const failedAttempts: string[] = []
  let lastStatus = 502

  for (const model of getModelChain()) {
    try {
      const response = await fetch(
        `${GEMINI_API_URL}/${model}:generateContent`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-goog-api-key": apiKey,
          },
          body: JSON.stringify({
            contents,
            systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
            generationConfig: {
              temperature: 0.7,
              maxOutputTokens: 1024,
            },
          }),
        }
      )

      const payload = await response.json().catch(() => null)

      if (response.ok) {
        const reply = extractReply(payload)
        if (reply) {
          return NextResponse.json({ reply }, { status: 200 })
        }
        failedAttempts.push(`${model}:empty`)
        continue
      }

      lastStatus = response.status
      const upstream = extractUpstreamError(payload)

      if (response.status === 429 || response.status >= 500) {
        failedAttempts.push(`${model}:${response.status}`)
        console.error("[/api/resumate] Gemini retryable error:", model, response.status, upstream)
        continue
      }

      console.error("[/api/resumate] Gemini upstream error:", model, response.status, upstream)
      return NextResponse.json(
        { error: "The AI service is unavailable right now. Please try again later." },
        { status: 502 }
      )
    } catch (error: unknown) {
      failedAttempts.push(`${model}:network`)
      console.error(
        "[/api/resumate] Error calling Gemini:",
        model,
        error instanceof Error ? error.message : error
      )
    }
  }

  console.error("[/api/resumate] All Gemini attempts failed:", failedAttempts.join(", "))
  return NextResponse.json(
    {
      error:
        lastStatus === 429
          ? "The AI service is currently overloaded or rate-limited. Please try again in a moment."
          : "The AI service is unavailable right now. Please try again later.",
    },
    { status: lastStatus === 429 ? 429 : 502 }
  )
}

export async function GET() {
  return NextResponse.json(
    {
      message: "ResuMate chat endpoint",
      method: "POST",
    },
    { status: 200 }
  )
}
