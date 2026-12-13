import { NextRequest, NextResponse } from "next/server"
import { parseResume } from "@/lib/parsers/resume-parser"
import { analyzeResume as runDeterministicAnalysis, matchJobDescription as runDeterministicMatch } from "@/lib/ats"
import { enrichResume } from "@/lib/ats/ai"
import { getGeminiEvidence } from "@/lib/ats/gemini-evidence"
import type { ResumeData } from "@/types"

const RATE_LIMIT = new Map<string, { count: number; resetAt: number }>()
const RATE_LIMIT_WINDOW = 60_000
const RATE_LIMIT_MAX = 30

function checkRateLimit(ip: string): boolean {
  const now = Date.now()
  const entry = RATE_LIMIT.get(ip)
  if (!entry || now > entry.resetAt) {
    RATE_LIMIT.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW })
    return true
  }
  if (entry.count >= RATE_LIMIT_MAX) return false
  entry.count++
  return true
}

function rateLimitHeaders(ip: string): Record<string, string> {
  const entry = RATE_LIMIT.get(ip)
  const remaining = entry ? Math.max(0, RATE_LIMIT_MAX - entry.count) : RATE_LIMIT_MAX
  const reset = entry ? Math.ceil((entry.resetAt - Date.now()) / 1000) : 60
  return {
    "X-RateLimit-Limit": String(RATE_LIMIT_MAX),
    "X-RateLimit-Remaining": String(remaining),
    "X-RateLimit-Reset": String(reset),
  }
}

export async function POST(request: NextRequest) {
  const ip = request.headers.get("x-forwarded-for") ?? request.headers.get("x-real-ip") ?? "unknown"
  const headers = rateLimitHeaders(ip)

  if (!checkRateLimit(ip)) {
    return NextResponse.json(
      { error: "Rate limit exceeded. Please try again later." },
      { status: 429, headers }
    )
  }

  try {
    const body = await request.json()
    const { resumeText, jobDescription } = body as {
      resumeText?: string
      jobDescription?: string
    }

    if (!resumeText || typeof resumeText !== "string" || resumeText.trim().length === 0) {
      return NextResponse.json(
        { error: "resumeText is required and must be a non-empty string." },
        { status: 400, headers }
      )
    }

    if (resumeText.length > 50_000) {
      return NextResponse.json(
        { error: "resumeText exceeds maximum length of 50,000 characters." },
        { status: 400, headers }
      )
    }

    const parsed: ResumeData = parseResume(resumeText)
    const enriched = await enrichResume(parsed, jobDescription)
    const atsScore = enriched?.score ?? runDeterministicAnalysis(parsed, jobDescription)
    const jobMatch = jobDescription ? enriched?.match ?? runDeterministicMatch(parsed, jobDescription) : undefined

    const geminiEvidence = await getGeminiEvidence(resumeText, jobDescription)
    if (geminiEvidence) {
      atsScore.geminiEvidence = geminiEvidence
    }

    return NextResponse.json(
      {
        success: true,
        data: {
          resume: parsed,
          atsScore,
          ...(jobMatch ? { jobMatch } : {}),
        },
      },
      { status: 200, headers }
    )
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Internal server error"
    console.error("[/api/analyze] Error:", message)
    return NextResponse.json(
      { error: "Failed to analyze resume. Please try again." },
      { status: 500, headers }
    )
  }
}

export async function GET() {
  return NextResponse.json(
    { error: "Method not allowed. Use POST." },
    { status: 405 }
  )
}
