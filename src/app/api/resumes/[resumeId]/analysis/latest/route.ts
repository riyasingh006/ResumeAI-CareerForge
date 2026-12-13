import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { getLatestAnalysis } from "@/lib/resumes/db"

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
    if (!result.analysis) {
      return NextResponse.json(
        { error: "No analysis found for this resume yet.", data: null },
        { status: 404 },
      )
    }
    return NextResponse.json(
      {
        success: true,
        data: {
          analysisId: result.analysis.analysisId,
          createdAt: result.analysis.createdAt,
          atsScore: result.analysis.atsScore,
          jobMatch: result.analysis.jobMatch,
          resume: result.resume,
        },
      },
      { status: 200 },
    )
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Internal server error"
    console.error("[/api/resumes/[resumeId]/analysis/latest] Error:", message)
    return NextResponse.json({ error: "Failed to load analysis." }, { status: 500 })
  }
}
