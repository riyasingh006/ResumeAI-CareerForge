import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { saveAnalysis } from "@/lib/resumes/db"
import type { ATSScore, JobMatch, ResumeData } from "@/types"

const MAX_PARSED_JSON = 400_000
const MAX_RAW_TEXT = 50_000

interface SaveAnalysisBody {
  resume?: unknown
  atsScore?: unknown
  jobMatch?: unknown
}

function isValidResume(resume: unknown): resume is ResumeData {
  if (typeof resume !== "object" || resume === null) return false
  const r = resume as Record<string, unknown>
  return (
    typeof r.id === "string" &&
    r.id.trim().length > 0 &&
    r.id.length <= 200 &&
    typeof r.createdAt === "string" &&
    typeof r.updatedAt === "string" &&
    JSON.stringify(r).length <= MAX_PARSED_JSON
  )
}

function isValidAtsScore(score: unknown): score is ATSScore {
  if (typeof score !== "object" || score === null) return false
  const s = score as Record<string, unknown>
  return typeof s.overall === "number" && Number.isFinite(s.overall) && s.overall >= 0 && s.overall <= 100
}

function sanitizeJobMatch(match: unknown): JobMatch | null {
  if (typeof match !== "object" || match === null) return null
  return match as JobMatch
}

function clampRawText(resume: ResumeData): ResumeData {
  if (typeof resume.rawText === "string" && resume.rawText.length > MAX_RAW_TEXT) {
    return { ...resume, rawText: resume.rawText.slice(0, MAX_RAW_TEXT) }
  }
  return resume
}

export async function POST(request: NextRequest) {
  const session = await auth.api.getSession({ headers: request.headers })
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized. Please sign in." }, { status: 401 })
  }

  let body: SaveAnalysisBody
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 })
  }

  if (!isValidResume(body.resume)) {
    return NextResponse.json(
      { error: "resume is required with a valid id, createdAt/updatedAt, and size under limit." },
      { status: 400 },
    )
  }
  if (!isValidAtsScore(body.atsScore)) {
    return NextResponse.json({ error: "atsScore.overall must be a number between 0 and 100." }, { status: 400 })
  }

  try {
    const result = saveAnalysis({
      userId: session.user.id,
      resume: clampRawText(body.resume),
      atsScore: body.atsScore,
      jobMatch: sanitizeJobMatch(body.jobMatch),
    })
    return NextResponse.json({ success: true, data: result }, { status: 201 })
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Internal server error"
    console.error("[/api/resumes/save-analysis] Error:", message)
    return NextResponse.json({ error: "Failed to save analysis." }, { status: 500 })
  }
}
