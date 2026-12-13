import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { listResumes } from "@/lib/resumes/db"

export async function GET(request: NextRequest) {
  const session = await auth.api.getSession({ headers: request.headers })
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized. Please sign in." }, { status: 401 })
  }

  try {
    const resumes = listResumes(session.user.id)
    return NextResponse.json({ success: true, data: resumes }, { status: 200 })
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Internal server error"
    console.error("[/api/resumes] Error:", message)
    return NextResponse.json({ error: "Failed to list resumes." }, { status: 500 })
  }
}
