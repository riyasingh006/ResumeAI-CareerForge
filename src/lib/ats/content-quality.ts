import type { ResumeData } from "@/types"
import { getBullets, wordCount } from "./helpers"
import { analyzeGrammar } from "./engines/grammar"
import { WEAK_PHRASES, BUZZWORDS } from "./lexicon"

export interface ContentQualityReport {
  score: number
  issues: string[]
  weakPhrases: string[]
  buzzwords: string[]
  firstPersonCount: number
  avgSentenceLength: number
  shortBullets: number
  longBullets: number
}

export function analyzeContentQuality(resume: ResumeData, rawText: string): ContentQualityReport {
  const text = rawText ?? ""
  const grammar = analyzeGrammar(resume, text)
  const bullets = getBullets(text).map((b) => b.text)
  const lower = text.toLowerCase()

  const weakPhrases = WEAK_PHRASES.filter((p) => lower.includes(p.toLowerCase()))
  const buzzwords = BUZZWORDS.filter((b) => lower.includes(b.toLowerCase()))
  const firstPersonCount = (lower.match(/\b(i|me|my|mine)\b/g) ?? []).length

  let shortBullets = 0
  let longBullets = 0
  for (const b of bullets) {
    const wc = b.trim().split(/\s+/).length
    if (wc < 5) shortBullets++
    if (wc > 35) longBullets++
  }

  const issues: string[] = []
  for (const issue of grammar.issues) issues.push(issue.explanation)

  let score = 100
  for (const issue of grammar.issues) {
    score -= issue.severity === "high" ? 8 : issue.severity === "medium" ? 5 : 2
  }
  score -= weakPhrases.length * 3
  score -= buzzwords.length * 2
  score -= firstPersonCount * 2
  if (bullets.length > 0) {
    score -= Math.min(15, (shortBullets / bullets.length) * 20)
    score -= Math.min(15, (longBullets / bullets.length) * 20)
  }
  if (grammar.avgSentenceLength > 24) score -= Math.min(10, (grammar.avgSentenceLength - 24) * 1.5)

  const shortLongBalance = shortBullets + longBullets
  if (bullets.length > 3 && shortLongBalance > 0) {
    if (shortBullets > longBullets) issues.push("Several bullets are shorter than 5 words. Expand them into meaningful statements.")
    if (longBullets > shortBullets) issues.push("Several bullets exceed 35 words. Split them for readability.")
  }
  if (firstPersonCount > 0) issues.push("First-person pronouns ('I', 'my') are best avoided in resumes; write in professional third-person.")
  if (weakPhrases.length > 0) issues.push(`Weak phrasing detected: ${weakPhrases.slice(0, 4).join(", ")}. Replace with action-driven language.`)
  if (buzzwords.length > 0) issues.push(`Buzzy phrases detected: ${buzzwords.slice(0, 4).join(", ")}. Prefer concrete, measurable outcomes.`)

  return {
    score: Math.max(0, Math.round(score)),
    issues: [...new Set(issues)].slice(0, 10),
    weakPhrases,
    buzzwords,
    firstPersonCount,
    avgSentenceLength: grammar.avgSentenceLength,
    shortBullets,
    longBullets,
  }
}
