import { NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { getAnalysisEvents, countResumeViews } from "@/lib/analytics/db"
import { listApplications } from "@/lib/applications/db"
import { getAnalysisHistory } from "@/lib/resumes/db"
import {
  computeAnalytics,
  mergeAnalyticsEvents,
  parseRange,
  ANALYTICS_RANGES,
} from "@/lib/analytics/aggregator"

export async function GET(request: Request) {
  const session = await auth.api.getSession({ headers: request.headers })
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized. Please sign in." }, { status: 401 })
  }

  const { searchParams } = new URL(request.url)
  const range = parseRange(searchParams.get("range"))
  if (!range) {
    return NextResponse.json(
      { error: `Invalid range. Valid ranges: ${ANALYTICS_RANGES.join(", ")}` },
      { status: 400 },
    )
  }

  try {
    const now = new Date()
    const windowStartMs = now.getTime() - 2 * 365 * 24 * 60 * 60 * 1000
    const fromIso = new Date(windowStartMs).toISOString()
    const toIso = now.toISOString()
    const canonical = getAnalysisHistory(session.user.id, fromIso, toIso)
    const legacy = getAnalysisEvents(session.user.id, fromIso, toIso)
    const insights = {
      totalViews: countResumeViews(session.user.id),
      applications: listApplications(session.user.id).map((app) => ({
        applicationDate: app.applicationDate,
        currentStatus: app.currentStatus,
        reachedInterview: app.reachedInterview,
      })),
    }
    const result = computeAnalytics(mergeAnalyticsEvents(canonical, legacy), range, now, insights)
    return NextResponse.json(result, { status: 200 })
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Internal server error"
    console.error("[/api/analytics] Error:", message)
    return NextResponse.json({ error: "Failed to compute analytics. Please try again." }, { status: 500 })
  }
}
