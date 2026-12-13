import { NextRequest, NextResponse } from "next/server"
import { parseResume } from "@/lib/parsers/resume-parser"
import { matchJobDescription as runDeterministicMatch } from "@/lib/ats"
import { enrichResume } from "@/lib/ats/ai"
import type { ResumeData } from "@/types"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { resumeText, jobDescription } = body as {
      resumeText?: string
      jobDescription?: string
    }

    if (!resumeText || typeof resumeText !== "string" || resumeText.trim().length === 0) {
      return NextResponse.json(
        { error: "resumeText is required and must be a non-empty string." },
        { status: 400 }
      )
    }

    if (!jobDescription || typeof jobDescription !== "string" || jobDescription.trim().length === 0) {
      return NextResponse.json(
        { error: "jobDescription is required and must be a non-empty string." },
        { status: 400 }
      )
    }

    if (resumeText.length > 50_000) {
      return NextResponse.json(
        { error: "resumeText exceeds maximum length of 50,000 characters." },
        { status: 400 }
      )
    }

    if (jobDescription.length > 20_000) {
      return NextResponse.json(
        { error: "jobDescription exceeds maximum length of 20,000 characters." },
        { status: 400 }
      )
    }

    const parsed: ResumeData = parseResume(resumeText)
    const enriched = await enrichResume(parsed, jobDescription)
    const matchResult = enriched?.match ?? runDeterministicMatch(parsed, jobDescription)

    return NextResponse.json(
      {
        success: true,
        data: matchResult,
      },
      { status: 200 }
    )
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Internal server error"
    console.error("[/api/match] Error:", message)
    return NextResponse.json(
      { error: "Failed to match resume against job description. Please try again." },
      { status: 500 }
    )
  }
}

export async function GET() {
  return NextResponse.json(
    { error: "Method not allowed. Use POST." },
    { status: 405 }
  )
}
