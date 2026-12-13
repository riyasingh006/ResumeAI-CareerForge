import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { callGeminiJSON, GeminiUnavailableError, isGeminiConfigured } from "@/lib/interview/gemini"
import { buildEvaluationPrompt } from "@/lib/interview/prompts"
import { validateEvaluationItems, type EvaluationResult } from "@/lib/interview/shared"

export const maxDuration = 120

interface RawEvaluation {
  index?: number
  score?: number
  strengths?: unknown
  weaknesses?: unknown
  missingConcepts?: unknown
  improvedAnswer?: unknown
  interviewTip?: unknown
}

function toStringArray(value: unknown, max = 4): string[] {
  if (!Array.isArray(value)) return []
  return value
    .filter((v): v is string => typeof v === "string" && v.trim().length > 0)
    .map((v) => v.trim())
    .slice(0, max)
}

export async function POST(request: NextRequest) {
  try {
    const session = await auth.api.getSession({ headers: request.headers })
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "You must be signed in to evaluate answers." },
        { status: 401 }
      )
    }

    if (!isGeminiConfigured()) {
      return NextResponse.json(
        { error: "AI evaluation is not configured on the server. Add GEMINI_API_KEY to enable it." },
        { status: 503 }
      )
    }

    let rawBody: unknown
    try {
      rawBody = await request.json()
    } catch {
      return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 })
    }

    const validated = validateEvaluationItems(rawBody)
    if (!validated.ok) {
      return NextResponse.json({ error: validated.error }, { status: 400 })
    }
    const items = validated.items

    const parsed = await callGeminiJSON<{ results?: RawEvaluation[] }>({
      systemInstruction:
        "You are ResumeAI Interview Coach's answer evaluator. Grade interview answers strictly, fairly, and specifically. Respond with strict JSON only.",
      prompt: buildEvaluationPrompt(items),
      temperature: 0.3,
      maxOutputTokens: 8192,
      jsonMode: true,
      timeoutMs: 90_000,
    })

    const rawResults = Array.isArray(parsed.results) ? parsed.results : []
    const results: EvaluationResult[] = items.map((item, i) => {
      const match =
        rawResults.find((r) => typeof r?.index === "number" && r.index === i) ?? rawResults[i] ?? {}
      const scoreRaw = typeof match.score === "number" ? match.score : Number.parseInt(String(match.score ?? ""), 10)
      const score = Number.isFinite(scoreRaw) ? Math.min(100, Math.max(0, Math.round(scoreRaw))) : 0
      return {
        questionId: item.questionId,
        score,
        strengths: toStringArray(match.strengths),
        weaknesses: toStringArray(match.weaknesses),
        missingConcepts: toStringArray(match.missingConcepts),
        improvedAnswer: typeof match.improvedAnswer === "string" ? match.improvedAnswer.trim() : "",
        interviewTip: typeof match.interviewTip === "string" ? match.interviewTip.trim() : "",
      }
    })

    return NextResponse.json({ success: true, data: { results } }, { status: 200 })
  } catch (error: unknown) {
    if (error instanceof GeminiUnavailableError) {
      const status = error.status === 429 ? 429 : error.status === 503 ? 503 : 502
      return NextResponse.json({ error: error.message }, { status })
    }
    const message = error instanceof Error ? error.message : "Internal server error"
    console.error("[/api/interview/evaluate] Error:", message)
    return NextResponse.json(
      { error: "Failed to evaluate the answer. Please try again." },
      { status: 500 }
    )
  }
}

export async function GET() {
  return NextResponse.json(
    {
      message: "Interview answer evaluation endpoint",
      method: "POST",
      engine: "google-gemini",
      requiredFields: ["items"],
    },
    { status: 200 }
  )
}
