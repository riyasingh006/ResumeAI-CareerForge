import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { recordAnalysisEvent } from "@/lib/analytics/db"

interface RecordEventBody {
  score?: unknown
  sections?: unknown
  resumeId?: unknown
  fileName?: unknown
}

function isValidSections(sections: unknown): sections is { name: string; value: number }[] {
  if (!Array.isArray(sections) || sections.length > 20) return false
  return sections.every(
    (s) =>
      typeof s === "object" &&
      s !== null &&
      typeof (s as { name?: unknown }).name === "string" &&
      ((s as { name?: unknown }).name as string).trim().length > 0 &&
      Number.isFinite((s as { value?: unknown }).value) &&
      ((s as { value?: number }).value as number) >= 0 &&
      ((s as { value?: number }).value as number) <= 100,
  )
}

export async function POST(request: NextRequest) {
  const session = await auth.api.getSession({ headers: request.headers })
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized. Please sign in." }, { status: 401 })
  }

  let body: RecordEventBody
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 })
  }

  const score = body.score
  if (!Number.isFinite(score as number) || (score as number) < 0 || (score as number) > 100) {
    return NextResponse.json({ error: "score must be a number between 0 and 100." }, { status: 400 })
  }

  const sections = body.sections ?? []
  if (!isValidSections(sections)) {
    return NextResponse.json(
      { error: "sections must be an array of at most 20 { name, value } pairs with values 0-100." },
      { status: 400 },
    )
  }

  try {
    recordAnalysisEvent({
      userId: session.user.id,
      score: Math.round(score as number),
      sections: sections.map((s) => ({ name: ((s.name as string) || "").trim().slice(0, 100), value: Math.round(s.value as number) })),
      resumeId: typeof body.resumeId === "string" && body.resumeId.length > 0 ? body.resumeId.slice(0, 200) : null,
      fileName: typeof body.fileName === "string" && body.fileName.length > 0 ? body.fileName.slice(0, 255) : null,
    })
    return NextResponse.json({ success: true }, { status: 201 })
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Internal server error"
    console.error("[/api/analytics/events] Error:", message)
    return NextResponse.json({ error: "Failed to record analytics event." }, { status: 500 })
  }
}
