const GEMINI_API_URL = "https://generativelanguage.googleapis.com/v1beta/models"
const MODEL_FALLBACKS = ["gemini-3.6-flash", "gemini-flash-latest", "gemini-3.5-flash"]

export class GeminiUnavailableError extends Error {
  status: number
  constructor(status: number, message: string) {
    super(message)
    this.name = "GeminiUnavailableError"
    this.status = status
  }
}

function getModelChain(): string[] {
  const configured = process.env.GEMINI_MODEL?.trim()
  if (!configured) return MODEL_FALLBACKS
  return [configured, ...MODEL_FALLBACKS.filter((model) => model !== configured)]
}

interface GeminiCallOptions {
  systemInstruction: string
  prompt: string
  temperature?: number
  maxOutputTokens?: number
  jsonMode?: boolean
  timeoutMs?: number
}

function extractText(payload: unknown): string {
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

export function isGeminiConfigured(): boolean {
  return Boolean(process.env.GEMINI_API_KEY)
}

export async function callGeminiJSON<T>(options: GeminiCallOptions): Promise<T> {
  const apiKey = process.env.GEMINI_API_KEY
  if (!apiKey) {
    throw new GeminiUnavailableError(503, "Gemini API key is not configured on the server.")
  }

  const {
    systemInstruction,
    prompt,
    temperature = 0.7,
    maxOutputTokens = 16384,
    jsonMode = true,
    timeoutMs = 180_000,
  } = options

  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)
  const failedAttempts: string[] = []
  let lastStatus = 502
  let lastUpstream = ""

  try {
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
            signal: controller.signal,
            body: JSON.stringify({
              contents: [{ role: "user", parts: [{ text: prompt }] }],
              systemInstruction: { parts: [{ text: systemInstruction }] },
              generationConfig: {
                temperature,
                maxOutputTokens,
                ...(jsonMode ? { responseMimeType: "application/json" } : {}),
              },
            }),
          }
        )

        const payload = await response.json().catch(() => null)

        if (response.ok) {
          const text = extractText(payload)
          if (text) {
            return parseModelJSON<T>(text)
          }
          failedAttempts.push(`${model}:empty`)
          continue
        }

        lastStatus = response.status
        lastUpstream = extractUpstreamError(payload)

        if (response.status === 429 || response.status >= 500) {
          failedAttempts.push(`${model}:${response.status}`)
          console.error("[interview/gemini] Retryable upstream error:", model, response.status, lastUpstream)
          continue
        }

        console.error("[interview/gemini] Upstream error:", model, response.status, lastUpstream)
        throw new GeminiUnavailableError(502, "The AI service rejected the request.")
      } catch (error: unknown) {
        if (error instanceof GeminiUnavailableError) throw error
        if (controller.signal.aborted) {
          throw new GeminiUnavailableError(504, "The AI request timed out. Please try again.")
        }
        failedAttempts.push(`${model}:network`)
        console.error(
          "[interview/gemini] Error calling Gemini:",
          model,
          error instanceof Error ? error.message : error
        )
      }
    }
  } finally {
    clearTimeout(timer)
  }

  console.error("[interview/gemini] All attempts failed:", failedAttempts.join(", "))
  if (lastStatus === 429) {
    throw new GeminiUnavailableError(429, "The AI service is rate-limited right now. Please try again in a moment.")
  }
  throw new GeminiUnavailableError(lastStatus === 503 ? 503 : 502, "The AI service is unavailable right now. Please try again later.")
}

function stripFences(text: string): string {
  return text
    .replace(/^\uFEFF/, "")
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/```\s*$/, "")
    .trim()
}

function parseModelJSON<T>(text: string): T {
  const cleaned = stripFences(text)
  try {
    return JSON.parse(cleaned) as T
  } catch {
    const start = cleaned.search(/[[{]/)
    const endObj = cleaned.lastIndexOf("}")
    const endArr = cleaned.lastIndexOf("]")
    const end = Math.max(endObj, endArr)
    if (start !== -1 && end > start) {
      return JSON.parse(cleaned.slice(start, end + 1)) as T
    }
    throw new GeminiUnavailableError(502, "The AI returned a malformed response.")
  }
}
