import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import Database from "better-sqlite3"
import { createDecipher } from "crypto"

const SECRET = process.env.BETTER_AUTH_SECRET || "default-secret-key"

function decrypt(text: string): string {
  if (!text) return ""
  try {
    const decipher = createDecipher("aes-256-cbc", SECRET)
    let decrypted = decipher.update(text, "hex", "utf8")
    decrypted += decipher.final("utf8")
    return decrypted
  } catch {
    return ""
  }
}

function getDb() {
  return new Database("./resume-analyzer.db")
}

export async function POST(request: NextRequest) {
  try {
    const session = await auth.api.getSession({ headers: request.headers })
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await request.json()
    const { key, value } = body

    if (!key || !["openai", "gemini"].includes(key)) {
      return NextResponse.json({ error: "Invalid key name" }, { status: 400 })
    }

    if (!value || typeof value !== "string") {
      return NextResponse.json({ error: "Invalid key value" }, { status: 400 })
    }

    const column = key === "openai" ? "openaiKey" : "geminiKey"

    const db = getDb()
    try {
      const encrypted = require("crypto").createCipher("aes-256-cbc", SECRET)
      let enc = encrypted.update(value, "utf8", "hex")
      enc += encrypted.final("hex")

      db.prepare(`UPDATE user SET ${column} = ?, updatedAt = datetime('now') WHERE id = ?`)
        .run(enc, session.user.id)
    } finally {
      db.close()
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("API key save error:", error)
    return NextResponse.json({ error: "Failed to save API key" }, { status: 500 })
  }
}

export async function GET(request: NextRequest) {
  try {
    const session = await auth.api.getSession({ headers: request.headers })
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const key = searchParams.get("key")
    const reveal = searchParams.get("reveal") === "true"

    if (!key || !["openai", "gemini"].includes(key)) {
      return NextResponse.json({ error: "Invalid key name" }, { status: 400 })
    }

    const column = key === "openai" ? "openaiKey" : "geminiKey"

    const db = getDb()
    try {
      const user = db.prepare(`SELECT ${column} FROM user WHERE id = ?`)
        .get(session.user.id) as Record<string, string> | undefined

      const stored = user?.[column] || ""

      if (reveal && stored) {
        return NextResponse.json({ value: decrypt(stored) })
      }

      return NextResponse.json({ masked: stored ? "****" + stored.slice(-4) : "" })
    } finally {
      db.close()
    }
  } catch (error) {
    console.error("API key fetch error:", error)
    return NextResponse.json({ error: "Failed to fetch API key" }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const session = await auth.api.getSession({ headers: request.headers })
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await request.json()
    const { key } = body

    if (!key || !["openai", "gemini"].includes(key)) {
      return NextResponse.json({ error: "Invalid key name" }, { status: 400 })
    }

    const column = key === "openai" ? "openaiKey" : "geminiKey"

    const db = getDb()
    try {
      db.prepare(`UPDATE user SET ${column} = '', updatedAt = datetime('now') WHERE id = ?`)
        .run(session.user.id)
    } finally {
      db.close()
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("API key delete error:", error)
    return NextResponse.json({ error: "Failed to delete API key" }, { status: 500 })
  }
}
