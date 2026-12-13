import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { setResumeSharing } from "@/lib/resumes/db"

interface RouteContext {
  params: Promise<{ resumeId: string }>
}

export async function POST(request: NextRequest, context: RouteContext) {
  const session = await auth.api.getSession({ headers: request.headers })
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized. Please sign in." }, { status: 401 })
  }

  const { resumeId } = await context.params
  if (!resumeId || resumeId.length > 200) {
    return NextResponse.json({ error: "Invalid resume id." }, { status: 400 })
  }

  let body: { isPublic?: unknown }
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 })
  }

  if (typeof body.isPublic !== "boolean") {
    return NextResponse.json({ error: "isPublic must be a boolean." }, { status: 400 })
  }

  try {
    const state = setResumeSharing(session.user.id, resumeId, body.isPublic)
    if (!state) {
      return NextResponse.json({ error: "Resume not found." }, { status: 404 })
    }
    return NextResponse.json(
      {
        success: true,
        data: {
          isPublic: state.isPublic,
          shareToken: state.shareToken,
          shareUrl: state.isPublic && state.shareToken ? `/share/${state.shareToken}` : null,
        },
      },
      { status: 200 },
    )
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Internal server error"
    console.error("[/api/resumes/[resumeId]/share] Error:", message)
    return NextResponse.json({ error: "Failed to update sharing." }, { status: 500 })
  }
}
