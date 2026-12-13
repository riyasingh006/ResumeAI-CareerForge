import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { createApplication, listApplications } from "@/lib/applications/db"
import { validateCreateApplication } from "@/lib/applications/validation"

export async function GET(request: NextRequest) {
  const session = await auth.api.getSession({ headers: request.headers })
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized. Please sign in." }, { status: 401 })
  }

  try {
    return NextResponse.json({ success: true, data: listApplications(session.user.id) }, { status: 200 })
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Internal server error"
    console.error("[/api/applications GET] Error:", message)
    return NextResponse.json({ error: "Failed to load applications." }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  const session = await auth.api.getSession({ headers: request.headers })
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized. Please sign in." }, { status: 401 })
  }

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 })
  }

  const validation = validateCreateApplication(body)
  if (!validation.ok) {
    return NextResponse.json({ error: validation.error }, { status: 400 })
  }

  try {
    const created = createApplication(session.user.id, validation.value)
    return NextResponse.json({ success: true, data: created }, { status: 201 })
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Internal server error"
    console.error("[/api/applications POST] Error:", message)
    return NextResponse.json({ error: "Failed to create application." }, { status: 500 })
  }
}
