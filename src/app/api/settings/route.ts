import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import Database from "better-sqlite3"
import { createCipher, createDecipher } from "crypto"

const SECRET = process.env.BETTER_AUTH_SECRET || "default-secret-key"

function encrypt(text: string): string {
  if (!text) return ""
  const cipher = createCipher("aes-256-cbc", SECRET)
  let encrypted = cipher.update(text, "utf8", "hex")
  encrypted += cipher.final("hex")
  return encrypted
}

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

function maskKey(key: string): string {
  if (!key) return ""
  if (key.length <= 8) return "****"
  return key.slice(0, 4) + "****" + key.slice(-4)
}

function getDb() {
  return new Database("./resume-analyzer.db")
}

export async function GET(request: NextRequest) {
  try {
    const session = await auth.api.getSession({ headers: request.headers })
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const db = getDb()
    try {
      const user = db.prepare(`
        SELECT theme, language, emailNotifications, atsScoreAlerts, weeklyDigest,
               profileVisibility, resumeSharing, openaiKey, geminiKey
        FROM user WHERE id = ?
      `).get(session.user.id) as Record<string, unknown> | undefined

      if (!user) {
        return NextResponse.json({ error: "User not found" }, { status: 404 })
      }

      return NextResponse.json({
        theme: user.theme || "system",
        language: user.language || "en",
        emailNotifications: Boolean(user.emailNotifications),
        atsScoreAlerts: Boolean(user.atsScoreAlerts),
        weeklyDigest: Boolean(user.weeklyDigest),
        profileVisibility: user.profileVisibility || "public",
        resumeSharing: Boolean(user.resumeSharing),
        openaiKey: user.openaiKey ? maskKey(decrypt(String(user.openaiKey))) : "",
        geminiKey: user.geminiKey ? maskKey(decrypt(String(user.geminiKey))) : "",
        hasOpenaiKey: Boolean(user.openaiKey),
        hasGeminiKey: Boolean(user.geminiKey),
      })
    } finally {
      db.close()
    }
  } catch (error) {
    console.error("Settings fetch error:", error)
    return NextResponse.json({ error: "Failed to fetch settings" }, { status: 500 })
  }
}

export async function PUT(request: NextRequest) {
  try {
    const session = await auth.api.getSession({ headers: request.headers })
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await request.json()
    const {
      theme, language, emailNotifications, atsScoreAlerts,
      weeklyDigest, profileVisibility, resumeSharing,
      openaiKey, geminiKey,
    } = body

    const fields: string[] = []
    const values: unknown[] = []

    if (theme !== undefined) { fields.push("theme = ?"); values.push(theme) }
    if (language !== undefined) { fields.push("language = ?"); values.push(language) }
    if (emailNotifications !== undefined) { fields.push("emailNotifications = ?"); values.push(emailNotifications ? 1 : 0) }
    if (atsScoreAlerts !== undefined) { fields.push("atsScoreAlerts = ?"); values.push(atsScoreAlerts ? 1 : 0) }
    if (weeklyDigest !== undefined) { fields.push("weeklyDigest = ?"); values.push(weeklyDigest ? 1 : 0) }
    if (profileVisibility !== undefined) { fields.push("profileVisibility = ?"); values.push(profileVisibility) }
    if (resumeSharing !== undefined) { fields.push("resumeSharing = ?"); values.push(resumeSharing ? 1 : 0) }
    if (openaiKey !== undefined) {
      if (openaiKey === "" || openaiKey === null) {
        fields.push("openaiKey = ?"); values.push("")
      } else if (!openaiKey.includes("****")) {
        fields.push("openaiKey = ?"); values.push(encrypt(openaiKey))
      }
    }
    if (geminiKey !== undefined) {
      if (geminiKey === "" || geminiKey === null) {
        fields.push("geminiKey = ?"); values.push("")
      } else if (!geminiKey.includes("****")) {
        fields.push("geminiKey = ?"); values.push(encrypt(geminiKey))
      }
    }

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
    console.error("Settings update error:", error)
    return NextResponse.json({ error: "Failed to update settings" }, { status: 500 })
  }
}
