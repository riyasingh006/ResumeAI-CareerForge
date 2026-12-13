import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { getRecommendationSource } from "@/lib/resumes/db"
import { generateRecommendations } from "@/lib/recommendations"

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
    const source = getRecommendationSource(session.user.id, resumeId)
    if (!source) {
      return NextResponse.json({ error: "Resume not found." }, { status: 404 })
    }

    const recommendations = generateRecommendations(
      source.hasAnalysis ? source.atsScore : null,
      source.resume,
    )

    return NextResponse.json(
      {
        success: true,
        data: {
          resumeId,
          hasAnalysis: source.hasAnalysis,
          overallScore: source.atsScore?.overall ?? null,
          recommendations,
        },
      },
      { status: 200 },
    )
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Internal server error"
    console.error("[/api/recommendations/[resumeId]] Error:", message)
    return NextResponse.json({ error: "Failed to generate recommendations." }, { status: 500 })
  }
}
