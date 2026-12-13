import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import Database from "better-sqlite3"
import { readdir, unlink } from "fs/promises"
import path from "path"

function getDb() {
  return new Database("./resume-analyzer.db")
}

export async function DELETE(request: NextRequest) {
  try {
    const session = await auth.api.getSession({ headers: request.headers })
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await request.json().catch(() => ({}))
    const { confirm } = body

    if (confirm !== "DELETE") {
      return NextResponse.json(
        { error: "Please type DELETE to confirm" },
        { status: 400 }
      )
    }

    const userId = session.user.id
    const db = getDb()

    try {
      db.prepare("DELETE FROM session WHERE userId = ?").run(userId)
      db.prepare("DELETE FROM account WHERE userId = ?").run(userId)
      db.prepare("DELETE FROM verification WHERE identifier = ?").run(`user:${userId}`)
      db.prepare("DELETE FROM user WHERE id = ?").run(userId)

      const avatarDir = path.join(process.cwd(), "public", "uploads", "avatars")
      try {
        const files = await readdir(avatarDir)
        for (const file of files) {
          if (file.startsWith(userId)) {
            await unlink(path.join(avatarDir, file)).catch(() => {})
          }
        }
      } catch {}
    } finally {
      db.close()
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Account delete error:", error)
    return NextResponse.json({ error: "Failed to delete account" }, { status: 500 })
  }
}
