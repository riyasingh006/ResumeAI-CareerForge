import type { ResumeData } from "@/types"
import { clamp, wordCount, containsAny, countContains, unique } from "../helpers"
import { ACTION_VERBS, BUZZWORDS, FILLER_WORDS, METRIC_PATTERNS } from "../lexicon"
import { detectSkills } from "../skills-taxonomy"
import type { CategoryInput } from "../types"

function extractSummary(resume: ResumeData, rawText: string): string {
  if (resume.personalInfo?.summary && resume.personalInfo.summary.trim().length > 0) return resume.personalInfo.summary
  const lines = rawText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0)
  const seenHeadings = new Set<string>()
  const bodies: string[] = []
  for (let i = 0; i < lines.length; i++) {
    if (/^(professional\s+summary|summary|career\s+objective|objective|about\s+me|profile|personal\s+profile|executive\s+summary):?$/i.test(lines[i])) {
      seenHeadings.add("summary")
      const body: string[] = []
      for (let j = i + 1; j < lines.length; j++) {
        if (/^[A-Z][\w\s]{0,30}:?$/i.test(lines[j]) && !/^(19|20)\d{2}/.test(lines[j])) break
        body.push(lines[j])
      }
      if (body.length > 0) bodies.push(body.join(" "))
      break
    }
  }
  return bodies.join(" ") || rawText.slice(0, 500)
}

export function scoreSummary(resume: ResumeData, rawText: string, jobDescription?: string): CategoryInput {
  const summary = extractSummary(resume, rawText)
  const words = wordCount(summary)
  let score = 0

  if (words >= 25 && words <= 90) score += 25
  else if (words > 0) score += 12
  else score += 0

  const lower = summary.toLowerCase()
  const hasDomain = /(engineer|developer|scientist|analyst|architect|designer|consultant|specialist|manager|lead|intern)/i.test(summary)
  if (hasDomain) score += 20

  const hasYears = /\b\d+\s*\+?\s*(years|yrs)\b/i.test(summary)
  if (hasYears) score += 15

  const hasMetrics = METRIC_PATTERNS.some((re) => re.test(summary)) && /\d/.test(summary)
  if (hasMetrics) score += 15

  const skillMatch = detectSkills(summary).detected
  if (skillMatch.length >= 3) score += 10
  else if (skillMatch.length >= 1) score += 5

  const verbs = unique(ACTION_VERBS.filter((v) => new RegExp(`\\b${v}`, "i").test(lower)))
  if (verbs.length > 0) score += 5

  const buzzwords = countContains(lower, BUZZWORDS)
  if (buzzwords > 0) score -= 10

  const fillerCount = countContains(lower, FILLER_WORDS)
  if (fillerCount > 2) score -= 5

  const firstPerson = /(^|\s)(i|i'm|my|me)(\s|,|\.)/i.test(summary)
  if (firstPerson) score -= 5

  if (jobDescription) {
    const jdWords = jobDescription.toLowerCase().split(/[^a-z0-9+#.]+/).filter((w) => w.length > 2)
    const uniqueJd = unique(jdWords)
    const freq = new Map<string, number>()
    for (const w of jdWords) freq.set(w, (freq.get(w) ?? 0) + 1)
    const top = uniqueJd.filter((w) => (freq.get(w) ?? 0) >= 2).slice(0, 20)
    const hits = top.filter((w) => lower.includes(w)).length
    if (top.length > 0) score += Math.min(15, (hits / top.length) * 15)
  }

  let feedback = ""
  if (words === 0) feedback = "No professional summary found. Add 2-4 lines summarizing your role, years of experience, key technologies and biggest measurable wins."
  else if (score >= 75) feedback = "Strong professional summary that clearly states role, experience level, technologies and measurable impact."
  else if (score >= 50) feedback = "Decent summary. Add a clear role title, years of experience, specific technologies and one quantified achievement."
  else feedback = "Make the summary specific: mention your role, years of experience, top technologies and a concrete quantified result instead of generic traits."

  return {
    key: "summary",
    name: "Professional Summary",
    weight: 10,
    score: clamp(score),
    feedback,
    details: { wordCount: words, hasDomain, hasYears, hasMetrics, detectedSkills: skillMatch.slice(0, 5).map((s) => s.name) },
  }
}
