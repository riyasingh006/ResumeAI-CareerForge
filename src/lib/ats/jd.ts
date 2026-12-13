import { getLines } from "./helpers"
import { findSkills } from "./skills-taxonomy"
import { hasSemanticMatch } from "./semantics"

export interface JDRequirementSkill {
  name: string
  importance: "high" | "medium" | "low"
  type: "hard" | "soft"
  requirement?: "required" | "preferred" | "unspecified"
}

export interface ParsedJobDescription {
  title: string
  company: string
  skills: JDRequirementSkill[]
  hardSkills: JDRequirementSkill[]
  softSkills: JDRequirementSkill[]
  requiredSkills: JDRequirementSkill[]
  preferredSkills: JDRequirementSkill[]
  responsibilities: string[]
  education: { degree?: string; field?: string }
  certifications: string[]
  experienceYears: { min: number; max?: number }
  rawText: string
}

const DEGREE_LEVELS = [
  "ph.d.",
  "phd",
  "doctorate",
  "master's degree",
  "master's",
  "masters",
  "mba",
  "bachelor's degree",
  "bachelor's",
  "bachelors",
  "b.s.",
  "b.a.",
  "b.tech",
  "m.s.",
  "m.a.",
  "associate's degree",
  "associate degree",
  "associate's",
  "high school diploma",
  "high school",
]

const CERTIFICATION_PATTERNS = [
  /\b(?:aws|amazon web services)\s+certified\b[^,.\n]*/gi,
  /\b(?:aws)\s+[a-z\s-]{2,30}\s+certification\b/gi,
  /\b(a+(?:ws|zure)|google|microsoft|cisco|oracle|comp ?tia|isc2|pmi|scrum(?: alliance| .org)?|kubernetes|certified kubernetes)\s*[a-z0-9 \/+\-]{2,40}\s*(?:certification|certified|credential)\b/gi,
  /\b(pmp|cissp|ccna|ccnp|ccie|aws certified|gcp certified|azure certified|security\+|network\+|a\+|oscp|ceh|cfe|kaizen|itil|pmp certification|six sigma)\b/gi,
]

const SOFT_SKILL_ALIASES = [
  "communication", "interpersonal skills", "teamwork", "collaboration", "leadership",
  "problem solving", "problem-solving", "critical thinking", "analytical skills",
  "time management", "organization", "adaptability", "flexibility", "creativity",
  "attention to detail", "ownership", "initiative", "decision making", "decision-making",
  "mentorship", "presentation skills", "negotiation", "conflict resolution",
  "emotional intelligence", "customer service", "relationship building", "stakeholder management",
]

const RESPONSIBILITY_HEADERS = [
  "responsibilities", "what you will do", "what you'll do", "the role", "about the role",
  "key responsibilities", "primary duties", "duties and responsibilities", "what you'll be doing",
  "main responsibilities", "your responsibilities", "job responsibilities", "responsibilities & duties",
]

const REQUIREMENT_HEADERS = [
  "requirements", "what you need", "qualifications", "what we're looking for", "what we are looking for",
  "skills and experience", "about you", "who you are", "requirements & qualifications",
]

function sectionLines(text: string, headers: string[]): string[] {
  const lines = getLines(text)
  const lowerLines = lines.map((l) => l.toLowerCase().replace(/[:：].*$/, "").trim())
  let start = -1
  for (let i = 0; i < lines.length; i++) {
    const bare = lowerLines[i].replace(/[^a-z&' ]/g, "").trim()
    if (headers.some((h) => bare === h || bare.startsWith(h) || h.startsWith(bare)) && lines[i].length < 40) {
      start = i
      break
    }
  }
  if (start < 0) return []
  const out: string[] = []
  for (let i = start + 1; i < lines.length; i++) {
    const line = lines[i].trim()
    if (!line) continue
    if (line.length < 40 && RESPONSIBILITY_HEADERS.some((h) => line.toLowerCase().startsWith(h))) continue
    if (line.length < 40 && REQUIREMENT_HEADERS.some((h) => line.toLowerCase().replace(/[:：]$/, "") === h)) break
    out.push(line)
  }
  return out
}

function extractTitle(lines: string[]): string {
  const titleLine = lines.find((l) => /^(job\s+title|title|position|role)[:\s]/i.test(l))
  if (titleLine) {
    const m = titleLine.match(/^[^:]+:\s*(.+)$/i)
    if (m) return m[1].trim().slice(0, 60)
  }
  const first = lines[0] ?? ""
  if (first.length > 4 && first.length <= 60 && !/^(https?|www)/i.test(first)) return first
  return ""
}

function extractCompany(lines: string[], title: string): string {
  const companyLine = lines.find((l) => /^(company|organization|employer)[:\s]/i.test(l))
  if (companyLine) {
    const m = companyLine.match(/^[^:]+:\s*(.+)$/i)
    if (m) return m[1].trim().slice(0, 60)
  }
  const atMatch = title.match(/@\s*([^@\n]+)/i)
  if (atMatch) return atMatch[1].trim()
  return ""
}

function extractExperienceYears(text: string): { min: number; max?: number } {
  const m = text.match(/(\d+)\+?\s*(?:-\s*(\d+)\+?)?\s*(?:years?|yrs?)(?:\s*of)?\s*(?:experience|expertise)?/i)
  if (m) {
    const min = parseInt(m[1], 10)
    const max = m[2] ? parseInt(m[2], 10) : undefined
    return { min, max }
  }
  const m2 = text.match(/(\d+)\s*\+\s*years?\s+(?:of\s+)?(?:hands-on\s+)?experience/i)
  if (m2) return { min: parseInt(m2[1], 10) }
  return { min: 0 }
}

function importanceForLine(line: string): "high" | "medium" | "low" {
  if (/(must have|required|essential|mandatory|minimum|non-negotiable)/i.test(line)) return "high"
  if (/(preferred|nice to have|a plus|an asset|bonus|desirable|plus)/i.test(line)) return "medium"
  return "medium"
}

function requirementForLine(line: string): "required" | "preferred" | "unspecified" {
  if (/(must have|required|essential|mandatory|minimum|non-negotiable|expert (?:in|level)|strong (?:knowledge|experience) of)/i.test(line)) return "required"
  if (/(preferred|nice to have|a plus|an asset|bonus|desirable)/i.test(line)) return "preferred"
  return "unspecified"
}

const REQUIREMENT_PRIORITY: Record<string, number> = { required: 3, preferred: 2, unspecified: 1 }

export function parseJobDescription(jd: string): ParsedJobDescription {
  const rawText = jd ?? ""
  const lines = getLines(rawText)

  const title = extractTitle(lines)
  const company = extractCompany(lines, title)
  const experienceYears = extractExperienceYears(rawText)
  const responsibilities = sectionLines(rawText, RESPONSIBILITY_HEADERS)
  const requirementsLines = sectionLines(rawText, REQUIREMENT_HEADERS)

  const hard = findSkills(rawText).map((s) => s.name)
  const softSet = new Set<string>()
  for (const alias of SOFT_SKILL_ALIASES) {
    if (hasSemanticMatch(alias, rawText).matched) softSet.add(alias)
  }

  const skills: JDRequirementSkill[] = []
  const seen = new Set<string>()
  const lineIndex = new Map<string, string>()
  const requirementLines = new Map<string, string>()
  for (const line of getLines(rawText)) {
    const lower = line.toLowerCase()
    for (const name of hard) {
      if (!lineIndex.has(name) && hasSemanticMatch(name, line).matched) lineIndex.set(name, lower)
      if (hasSemanticMatch(name, line).matched) {
        const current = requirementLines.get(name) ?? ""
        const candidateReq = requirementForLine(lower)
        if (REQUIREMENT_PRIORITY[candidateReq] >= REQUIREMENT_PRIORITY[requirementForLine(current)]) requirementLines.set(name, lower)
      }
    }
    for (const name of softSet) {
      if (!lineIndex.has(name) && hasSemanticMatch(name, line).matched) lineIndex.set(name, lower)
      if (hasSemanticMatch(name, line).matched) {
        const current = requirementLines.get(name) ?? ""
        const candidateReq = requirementForLine(lower)
        if (REQUIREMENT_PRIORITY[candidateReq] >= REQUIREMENT_PRIORITY[requirementForLine(current)]) requirementLines.set(name, lower)
      }
    }
  }

  for (const name of hard) {
    if (seen.has(name.toLowerCase())) continue
    seen.add(name.toLowerCase())
    const importance = importanceForLine(lineIndex.get(name) ?? "")
    const type: "hard" | "soft" = "hard"
    skills.push({ name, importance, type, requirement: requirementForLine(requirementLines.get(name) ?? "") })
  }
  for (const name of softSet) {
    if (seen.has(name.toLowerCase())) continue
    seen.add(name.toLowerCase())
    skills.push({ name, importance: importanceForLine(lineIndex.get(name) ?? ""), type: "soft", requirement: requirementForLine(requirementLines.get(name) ?? "") })
  }

  const education: { degree?: string; field?: string } = {}
  const eduFound = DEGREE_LEVELS.find((d) => hasSemanticMatch(d, rawText).matched)
  if (eduFound) {
    education.degree = eduFound
    const fieldMatch = rawText.match(/(?:in|in a|of)\s+([a-zA-Z ]{2,40}?)(?:,|\.| or | and )/i)
    if (fieldMatch) education.field = fieldMatch[1].trim()
  }

  const certifications: string[] = []
  const certSet = new Set<string>()
  for (const re of CERTIFICATION_PATTERNS) {
    const matches = rawText.match(re) ?? []
    for (const m of matches) {
      const clean = m.trim()
      if (clean.length > 1 && !certSet.has(clean.toLowerCase())) certSet.add(clean.toLowerCase())
    }
  }
  for (const line of getLines(rawText)) {
    if (/certification|certified|credential/i.test(line)) {
      for (const m of line.match(/\b[A-Za-z0-9][A-Za-z0-9\s\/+.\-&]{2,50}(?:certification|certified)\b/gi) ?? []) {
        const clean = m.trim()
        if (clean.length > 1 && !certSet.has(clean.toLowerCase())) certSet.add(clean.toLowerCase())
      }
    }
  }
  for (const c of certSet) certifications.push(c)

  const requirementText = requirementsLines.length > 0 ? requirementsLines.join("\n") : rawText

  return {
    title,
    company,
    skills,
    hardSkills: skills.filter((s) => s.type === "hard"),
    softSkills: skills.filter((s) => s.type === "soft"),
    requiredSkills: skills.filter((s) => s.type === "hard" && s.requirement === "required"),
    preferredSkills: skills.filter((s) => s.type === "hard" && s.requirement === "preferred"),
    responsibilities,
    education,
    certifications,
    experienceYears,
    rawText,
  }
}
