import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { getLatestAnalysis, renameResumeRecord, deleteResumeRecord } from "@/lib/resumes/db"

interface RouteContext {
  params: Promise<{ resumeId: string }>
}

export async function GET(request: NextRequest, context: RouteContext) {
  const session = await auth.api.getSession({ headers: request.headers })
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized. Please sign in." }, { status: 401 })
  }
  const { resumeId } = await context.params

  try {
    const result = getLatestAnalysis(session.user.id, resumeId)
    if (!result) {
      return NextResponse.json({ error: "Resume not found." }, { status: 404 })
    }
    return NextResponse.json(
      {
        success: true,
        data: {
          resume: result.resume,
          analysis: result.analysis,
          hasAnalysis: result.analysis !== null,
        },
      },
      { status: 200 },
    )
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Internal server error"
    console.error("[/api/resumes/[resumeId]] Error:", message)
    return NextResponse.json({ error: "Failed to load resume." }, { status: 500 })
  }
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  const session = await auth.api.getSession({ headers: request.headers })
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized. Please sign in." }, { status: 401 })
  }
  const { resumeId } = await context.params

  let body: { fileName?: unknown }
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 })
  }

  const fileName = body.fileName
  if (typeof fileName !== "string" || fileName.trim().length === 0 || fileName.length > 255) {
    return NextResponse.json({ error: "fileName must be a non-empty string of at most 255 characters." }, { status: 400 })
  }

  try {
    const updated = renameResumeRecord(session.user.id, resumeId, fileName.trim())
    if (!updated) {
      return NextResponse.json({ error: "Resume not found." }, { status: 404 })
    }
    return NextResponse.json({ success: true }, { status: 200 })
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Internal server error"
    console.error("[/api/resumes/[resumeId] PATCH] Error:", message)
    return NextResponse.json({ error: "Failed to rename resume." }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest, context: RouteContext) {
  const session = await auth.api.getSession({ headers: request.headers })
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized. Please sign in." }, { status: 401 })
  }
  const { resumeId } = await context.params

  try {
    const deleted = deleteResumeRecord(session.user.id, resumeId)
    if (!deleted) {
      return NextResponse.json({ error: "Resume not found." }, { status: 404 })
    }
    return NextResponse.json({ success: true }, { status: 200 })
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Internal server error"
    console.error("[/api/resumes/[resumeId] DELETE] Error:", message)
    return NextResponse.json({ error: "Failed to delete resume." }, { status: 500 })
  }
}
