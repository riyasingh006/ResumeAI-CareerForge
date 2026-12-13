import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { callGeminiJSON, GeminiUnavailableError, isGeminiConfigured } from "@/lib/interview/gemini"
import { INTERVIEW_COACH_SYSTEM_INSTRUCTION, buildGenerationPrompt } from "@/lib/interview/prompts"
import {
  validateGenerateBody,
  normalizeQuestion,
  removeDuplicates,
  questionSatisfiesFocus,
  questionMatchesDifficulty,
  hasSubstantiveResumeContext,
  GENERATION_CHUNK_SIZE,
  MAX_TOPUP_ROUNDS,
  type GenerateRequestBody,
  type NormalizedQuestion,
} from "@/lib/interview/shared"
import { generateId } from "@/lib/utils"

export const maxDuration = 300

interface ChunkResult {
  questions: NormalizedQuestion[]
}

async function generateChunk(
  body: GenerateRequestBody,
  chunkCount: number,
  chunkIndex: number,
  totalChunks: number,
  avoidQuestions: string[]
): Promise<ChunkResult> {
  const prompt = buildGenerationPrompt({
    body,
    chunkCount,
    chunkIndex,
    totalChunks,
    avoidQuestions,
  })

  const parsed = await callGeminiJSON<{ questions?: unknown[] }>({
    systemInstruction: INTERVIEW_COACH_SYSTEM_INSTRUCTION,
    prompt,
    temperature: 0.75,
    maxOutputTokens: 16384,
    jsonMode: true,
  })

  const rawQuestions = Array.isArray(parsed.questions) ? parsed.questions : []
  const normalized = rawQuestions
    .map((q) => normalizeQuestion(q, body.category))
    .filter((q): q is NormalizedQuestion => q !== null)

  return { questions: normalized }
}

export async function POST(request: NextRequest) {
  try {
    const session = await auth.api.getSession({ headers: request.headers })
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "You must be signed in to generate interview questions." },
        { status: 401 }
      )
    }

    if (!isGeminiConfigured()) {
      return NextResponse.json(
        { error: "AI generation is not configured on the server. Add GEMINI_API_KEY to enable it." },
        { status: 503 }
      )
    }

    let rawBody: unknown
    try {
      rawBody = await request.json()
    } catch {
      return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 })
    }

    const validated = validateGenerateBody(rawBody)
    if (!validated.ok) {
      return NextResponse.json({ error: validated.error }, { status: 400 })
    }
    const body = validated.value

    if (body.category === "resume-based" && !hasSubstantiveResumeContext(body.resumeContext)) {
      return NextResponse.json(
        { error: "Select one of your uploaded resumes before generating Resume Based questions." },
        { status: 400 }
      )
    }

    const requested = body.count
    const warnings: string[] = []

    // Plan chunks (capped so very large counts stay within reasonable time)
    const baseChunks: number[] = []
    let remaining = requested
    while (remaining > 0) {
      const size = Math.min(GENERATION_CHUNK_SIZE, remaining)
      baseChunks.push(size)
      remaining -= size
    }

    const collected: NormalizedQuestion[] = []
    const seenQuestions: string[] = []

    const acceptQuestions = (candidates: NormalizedQuestion[]): number => {
      let accepted = 0
      for (const q of candidates) {
        if (collected.length >= requested) break
        if (!questionMatchesDifficulty(q, body.difficulty)) continue
        if (!questionSatisfiesFocus(q, body.focus ?? "all", body.company)) continue
        collected.push(q)
        seenQuestions.push(q.question)
        accepted++
      }
      return accepted
    }

    // Base generation — chunks processed with limited concurrency
    const CONCURRENCY = 2
    let nextChunk = 0
    const totalBase = baseChunks.length
    const failedChunks: number[] = []

    async function worker() {
      while (nextChunk < totalBase && collected.length < requested) {
        const index = nextChunk++
        const size = Math.min(baseChunks[index], requested - collected.length)
        if (size <= 0) continue
        try {
          const result = await generateChunk(body, size, index, totalBase, seenQuestions)
          acceptQuestions(removeDuplicates(result.questions))
        } catch (error: unknown) {
          if (
            error instanceof GeminiUnavailableError &&
            (error.status === 503 || error.status === 429 || error.status === 502 || error.status === 504)
          ) {
            throw error
          }
          failedChunks.push(index)
          console.error("[/api/interview/generate] chunk failed:", index, error instanceof Error ? error.message : error)
        }
      }
    }

    try {
      const workers = Array.from({ length: Math.min(CONCURRENCY, totalBase) }, () => worker())
      await Promise.all(workers)
    } catch (error: unknown) {
      if (error instanceof GeminiUnavailableError) {
        const status = error.status === 429 ? 429 : error.status === 503 ? 503 : 502
        return NextResponse.json(
          { error: error.message },
          { status }
        )
      }
      throw error
    }

    // Top-up rounds to reach the exact requested count
    let round = 0
    while (collected.length < requested && round < MAX_TOPUP_ROUNDS) {
      round += 1
      const deficit = requested - collected.length
      const retryFailed = failedChunks.length > 0 && round === 1
      const sizes: number[] = []
      let left = retryFailed ? deficit : deficit
      while (left > 0) {
        const size = Math.min(GENERATION_CHUNK_SIZE, left)
        sizes.push(size)
        left -= size
      }

      let roundFailed = false
      for (let i = 0; i < sizes.length; i += 2) {
        const batch = sizes.slice(i, i + 2)
        const results = await Promise.allSettled(
          batch.map((size, j) =>
            generateChunk(
              body,
              Math.min(size, requested - collected.length),
              totalBase + i + j,
              totalBase + sizes.length,
              seenQuestions
            )
          )
        )
        for (const result of results) {
          if (result.status === "fulfilled") {
            acceptQuestions(removeDuplicates(result.value.questions))
          } else {
            const err = result.reason
            if (err instanceof GeminiUnavailableError && (err.status === 429 || err.status >= 500)) {
              roundFailed = true
            }
          }
        }
        if (collected.length >= requested) break
      }

      if (collected.length < requested && (roundFailed || retryFailed)) {
        continue
      }
      if (collected.length < requested && !roundFailed) {
        break
      }
    }

    if (collected.length === 0) {
      return NextResponse.json(
        { error: "The AI service could not generate valid questions for this configuration. Please try again." },
        { status: 502 }
      )
    }

    if (collected.length < requested) {
      warnings.push(`Generated ${collected.length} of ${requested} requested questions after validation. Try generating again for more.`)
    }

    // Assign IDs and finalize
    const questions = collected.slice(0, requested).map((q) => ({
      ...q,
      id: generateId(),
      company: q.company ?? body.company,
      technology: q.technology ?? body.language,
      topic: q.topic ?? body.topic,
    }))

    return NextResponse.json(
      {
        success: true,
        data: {
          category: body.category,
          difficulty: body.difficulty,
          focus: body.focus ?? "all",
          requestedCount: requested,
          count: questions.length,
          engine: "gemini",
          resumeId: body.resumeContext?.id,
          warnings: warnings.length ? warnings : undefined,
          questions,
        },
      },
      { status: 200 }
    )
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Internal server error"
    console.error("[/api/interview/generate] Error:", message)
    return NextResponse.json(
      { error: "Failed to generate interview questions. Please try again." },
      { status: 500 }
    )
  }
}

export async function GET() {
  return NextResponse.json(
    {
      message: "AI interview question generation endpoint",
      method: "POST",
      engine: "google-gemini",
      requiredFields: ["category", "count", "difficulty"],
      optionalFields: [
        "language", "topic", "behavioralTopic", "company", "experienceLevel",
        "focus", "communicationLanguage", "resumeContext",
      ],
    },
    { status: 200 }
  )
}
