import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import Database from "better-sqlite3"

function getDb() {
  return new Database("./resume-analyzer.db")
}

export async function PUT(request: NextRequest) {
  try {
    const session = await auth.api.getSession({
      headers: request.headers,
    })

    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await request.json()
    const { name, username, bio, phone, location } = body

    if (name !== undefined && (typeof name !== "string" || name.trim().length < 2)) {
      return NextResponse.json({ error: "Name must be at least 2 characters" }, { status: 400 })
    }

    if (username !== undefined && username !== "" && typeof username === "string") {
      if (username.length < 3 || username.length > 30) {
        return NextResponse.json({ error: "Username must be 3-30 characters" }, { status: 400 })
      }
      if (!/^[a-zA-Z0-9_]+$/.test(username)) {
        return NextResponse.json({ error: "Username can only contain letters, numbers, and underscores" }, { status: 400 })
      }
    }

    const fields: string[] = []
    const values: unknown[] = []

    if (name !== undefined) { fields.push("name = ?"); values.push(name.trim()) }
    if (username !== undefined) { fields.push("username = ?"); values.push(username.trim()) }
    if (bio !== undefined) { fields.push("bio = ?"); values.push(bio.trim()) }
    if (phone !== undefined) { fields.push("phone = ?"); values.push(phone.trim()) }
    if (location !== undefined) { fields.push("location = ?"); values.push(location.trim()) }

    if (fields.length === 0) {
      return NextResponse.json({ error: "No fields to update" }, { status: 400 })
    }

    fields.push("updatedAt = datetime('now')")
    values.push(session.user.id)

    const db = getDb()
    try {
      db.prepare(`UPDATE user SET ${fields.join(", ")} WHERE id = ?`).run(...values)
    } finally {
      db.close()
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Profile update error:", error)
    return NextResponse.json({ error: "Failed to update profile" }, { status: 500 })
  }
}

export async function GET(request: NextRequest) {
  try {
    const session = await auth.api.getSession({
      headers: request.headers,
    })

    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const db = getDb()
    try {
      const user = db.prepare(
        "SELECT id, name, email, image, username, bio, phone, location, createdAt, updatedAt FROM user WHERE id = ?"
      ).get(session.user.id) as Record<string, unknown> | undefined

      if (!user) {
        return NextResponse.json({ error: "User not found" }, { status: 404 })
      }

      return NextResponse.json(user)
    } finally {
      db.close()
    }
  } catch (error) {
    console.error("Profile fetch error:", error)
    return NextResponse.json({ error: "Failed to fetch profile" }, { status: 500 })
  }
}
