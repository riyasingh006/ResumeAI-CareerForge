import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { analyzeSkillGap, DEFAULT_WEEKLY_HOURS, listRoleTitles } from "@/lib/skill-gap/engine"
import type { AnalyzeRequestBody, InputSkill, ProficiencyLevel } from "@/lib/skill-gap/types"

const VALID_LEVELS: ProficiencyLevel[] = ["beginner", "intermediate", "advanced", "expert"]

function validateBody(raw: unknown): { body: AnalyzeRequestBody } | { error: string } {
  if (typeof raw !== "object" || raw === null) {
    return { error: "Request body must be a JSON object." }
  }
  const obj = raw as Record<string, unknown>

  if (!Array.isArray(obj.skills) || obj.skills.length === 0) {
    return { error: "skills must be a non-empty array of { name, level? }." }
  }
  const skills: InputSkill[] = []
  for (const item of obj.skills.slice(0, 200)) {
    if (typeof item !== "object" || item === null) continue
    const s = item as Record<string, unknown>
    if (typeof s.name !== "string" || !s.name.trim()) continue
    const level =
      typeof s.level === "string" && VALID_LEVELS.includes(s.level as ProficiencyLevel)
        ? (s.level as ProficiencyLevel)
        : undefined
    skills.push({
      name: s.name,
      level,
      source: s.source === "resume" ? "resume" : "manual",
      evidence: s.evidence === "estimated" ? "estimated" : "verified",
    })
  }
  if (skills.length === 0) {
    return { error: "No valid skills provided." }
  }

  if (typeof obj.targetRole !== "string" || !obj.targetRole.trim()) {
    return { error: "targetRole is required." }
  }

  let weeklyHours = DEFAULT_WEEKLY_HOURS
  if (obj.weeklyHours !== undefined) {
    const parsed = Number(obj.weeklyHours)
    if (!Number.isFinite(parsed)) {
      return { error: "weeklyHours must be a number." }
    }
    weeklyHours = parsed
  }

  return { body: { skills, targetRole: obj.targetRole.trim(), weeklyHours } }
}

export async function POST(request: NextRequest) {
  try {
    const session = await auth.api.getSession({ headers: request.headers })
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized. Please sign in." }, { status: 401 })
    }

    let raw: unknown
    try {
      raw = await request.json()
    } catch {
      return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 })
    }

    const validated = validateBody(raw)
    if ("error" in validated) {
      return NextResponse.json({ error: validated.error }, { status: 400 })
    }

    try {
      const analysis = analyzeSkillGap(validated.body)
      return NextResponse.json(analysis)
    } catch (engineError) {
      const message =
        engineError instanceof Error && engineError.message.includes("Unknown target role")
          ? `${engineError.message} Valid roles: ${listRoleTitles().join(", ")}.`
          : "Failed to analyze skill gap."
      return NextResponse.json({ error: message }, { status: 400 })
    }
  } catch (error) {
    console.error("[skill-gap/analyze] Unexpected error:", error)
    return NextResponse.json(
      { error: "Internal server error while analyzing skill gap." },
      { status: 500 },
    )
  }
}
