import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { deleteApplication, getApplication, updateApplication } from "@/lib/applications/db"
import { validateUpdateApplication } from "@/lib/applications/validation"

interface RouteContext {
  params: Promise<{ id: string }>
}

export async function GET(request: NextRequest, context: RouteContext) {
  const session = await auth.api.getSession({ headers: request.headers })
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized. Please sign in." }, { status: 401 })
  }

  const { id } = await context.params
  try {
    const application = getApplication(session.user.id, id)
    if (!application) {
      return NextResponse.json({ error: "Application not found." }, { status: 404 })
    }
    return NextResponse.json({ success: true, data: application }, { status: 200 })
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Internal server error"
    console.error("[/api/applications/[id] GET] Error:", message)
    return NextResponse.json({ error: "Failed to load application." }, { status: 500 })
  }
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  const session = await auth.api.getSession({ headers: request.headers })
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized. Please sign in." }, { status: 401 })
  }

  const { id } = await context.params
  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 })
  }

  const validation = validateUpdateApplication(body)
  if (!validation.ok) {
    return NextResponse.json({ error: validation.error }, { status: 400 })
  }

  try {
    const updated = updateApplication(session.user.id, id, validation.value)
    if (!updated) {
      return NextResponse.json({ error: "Application not found." }, { status: 404 })
    }
    return NextResponse.json({ success: true, data: updated }, { status: 200 })
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Internal server error"
    console.error("[/api/applications/[id] PATCH] Error:", message)
    return NextResponse.json({ error: "Failed to update application." }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest, context: RouteContext) {
  const session = await auth.api.getSession({ headers: request.headers })
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized. Please sign in." }, { status: 401 })
  }

  const { id } = await context.params
  try {
    const deleted = deleteApplication(session.user.id, id)
    if (!deleted) {
      return NextResponse.json({ error: "Application not found." }, { status: 404 })
    }
    return NextResponse.json({ success: true }, { status: 200 })
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Internal server error"
    console.error("[/api/applications/[id] DELETE] Error:", message)
    return NextResponse.json({ error: "Failed to delete application." }, { status: 500 })
  }
}
