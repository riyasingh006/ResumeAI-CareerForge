import type { ResumeData } from "@/types"
import { canonicalizeSkillName, matchSkillsInText } from "./engine"
import { levelIndex, type InputSkill, type ProficiencyLevel } from "./types"

export function extractSkillsFromResume(resume: ResumeData): InputSkill[] {
  const verified = new Map<string, InputSkill>()

  for (const category of resume.skills ?? []) {
    for (const item of category.skills ?? []) {
      if (!item.name?.trim()) continue
      const canonical = canonicalizeSkillName(item.name)
      const key = canonical.toLowerCase()
      const level: ProficiencyLevel = item.level ?? "beginner"
      const existing = verified.get(key)
      if (!existing || levelIndex(level) > levelIndex(existing.level ?? "beginner")) {
        verified.set(key, { name: canonical, level, source: "resume", evidence: "verified" })
      }
    }
  }

  const mentionCounts = new Map<string, { name: string; count: number }>()
  const bumpMention = (raw: string) => {
    if (!raw?.trim()) return
    const canonical = canonicalizeSkillName(raw)
    const key = canonical.toLowerCase()
    if (verified.has(key)) return
    const existing = mentionCounts.get(key)
    if (existing) {
      existing.count += 1
    } else {
      mentionCounts.set(key, { name: canonical, count: 1 })
    }
  }

  for (const project of resume.projects ?? []) {
    for (const tech of project.technologies ?? []) {
      bumpMention(tech)
    }
  }

  for (const experience of resume.experience ?? []) {
    const text = [experience.position, experience.description, ...(experience.highlights ?? [])]
      .filter(Boolean)
      .join(" ")
    for (const matched of matchSkillsInText(text)) {
      bumpMention(matched)
    }
  }

  const estimated: InputSkill[] = [...mentionCounts.values()].map(({ name, count }) => ({
    name,
    level: count >= 2 ? "intermediate" : "beginner",
    source: "resume",
    evidence: "estimated",
  }))

  return [...verified.values(), ...estimated].sort((a, b) => a.name.localeCompare(b.name))
}
