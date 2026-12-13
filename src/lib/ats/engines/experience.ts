import type { ResumeData } from "@/types"
import { clamp, getBullets, countMetrics, parseYearRange, estimateYearsExperience, unique } from "../helpers"
import { ACTION_VERBS, WEAK_PHRASES, PASSIVE_MARKERS, LEADERSHIP_VERBS, QUANTIFIED_WORDS, INTERNSHIP_WORDS } from "../lexicon"
import type { CategoryInput, ExperienceAnalysis } from "../types"

function extractExperienceText(resume: ResumeData, rawText: string): string {
  if (resume.experience && resume.experience.length > 0) {
    return resume.experience
      .flatMap((e) => [e.company ?? "", e.position ?? "", e.startDate ?? "", e.endDate ?? "", e.description ?? "", ...(e.highlights ?? [])])
      .join("\n")
  }
  const lines = rawText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0)
  const out: string[] = []
  let capture = false
  for (const line of lines) {
    if (/^(work\s+experience|professional\s+experience|employment\s+history|work\s+history|relevant\s+experience|experience|employment):?$/i.test(line)) {
      capture = true
      continue
    }
    if (capture) {
      if (/^(education|skills|projects|certifications|achievements|awards|languages|interests|references):?$/i.test(line)) break
      out.push(line)
    }
  }
  return out.join("\n")
}

export function analyzeExperience(resume: ResumeData, rawText: string): ExperienceAnalysis {
  const expText = extractExperienceText(resume, rawText)
  const entries = Math.max(resume.experience?.length ?? 0, expText.length > 0 ? (rawText.match(/(19|20)\d{2}\s*[-–—to]\s*(present|(19|20)\d{2})/gi)?.length ?? 0) : 0)
  const bullets = getBullets(expText)
  const metricsCount = countMetrics(expText)

  let actionVerbCount = 0
  let weakPhraseCount = 0
  let leadership = false
  const verbsSeen = new Set<string>()
  for (const b of bullets) {
    const firstWord = b.text.toLowerCase().replace(/^[^a-z]*/, "").split(/\s+/)[0] ?? ""
    const verbBase = firstWord.replace(/ed$|ing$|es$|s$/, "")
    if (ACTION_VERBS.includes(firstWord) || ACTION_VERBS.includes(verbBase)) {
      actionVerbCount++
      verbsSeen.add(firstWord)
    }
    if (WEAK_PHRASES.some((p) => b.text.toLowerCase().includes(p))) weakPhraseCount++
  }
  leadership = LEADERSHIP_VERBS.some((v) => new RegExp(`\\b${v}`, "i").test(expText)) || /(team|mentor|lead|direct|headed|oversaw)/i.test(expText)

  const starScore = Math.min(100, metricsCount * 12 + (actionVerbCount / Math.max(1, bullets.length)) * 40 + (leadership ? 10 : 0))

  const techKeywords = [
    "react", "node", "python", "java", "aws", "azure", "gcp", "docker", "kubernetes", "sql", "mongodb", "redis",
    "graphql", "rest", "microservices", "kafka", "ci/cd", "terraform", "machine learning", "llm", "typescript", "go",
  ]
  const technicalDepth = Math.round((techKeywords.filter((k) => expText.toLowerCase().includes(k)).length / techKeywords.length) * 100)

  const ranges = (resume.experience ?? []).map((e) => parseYearRange(`${e.startDate ?? ""} ${e.endDate ?? ""}`))
  let yearsOfExperience = estimateYearsExperience(ranges)
  if (yearsOfExperience === 0 && expText.length > 0) {
    const yearMatches = expText.match(/(19|20)\d{2}/g)
    if (yearMatches && yearMatches.length >= 2) {
      yearsOfExperience = Math.round((Number(yearMatches[yearMatches.length - 1]) - Number(yearMatches[0])) * 10) / 10
    }
  }
  if (yearsOfExperience === 0) {
    const today = new Date().getFullYear()
    const firstYear = expText.match(/(19|20)\d{2}/)
    if (firstYear) yearsOfExperience = Math.max(0, today - Number(firstYear[0]))
  }

  const hasInternships = INTERNSHIP_WORDS.some((w) => new RegExp(`\\b${w}`, "i").test(expText))

  const highlights: string[] = []
  if (metricsCount >= 4) highlights.push(`Strong quantified impact with ${metricsCount} measurable results.`)
  else if (metricsCount > 0) highlights.push(`Some quantified results (${metricsCount}). Add numbers to more achievements.`)
  else highlights.push("No quantified metrics found. Add percentages, dollar amounts, time savings or scale to your achievements.")
  if (actionVerbCount > 0) highlights.push(`${actionVerbCount} bullet points start with a strong action verb.`)
  if (leadership) highlights.push("Leadership experience detected (managing, mentoring or leading teams).")
  if (weakPhraseCount > 0) highlights.push(`${weakPhraseCount} bullet points use weak phrasing like 'responsible for'. Replace with action verbs and results.`)

  return {
    entries,
    hasMetrics: metricsCount > 0,
    metricsCount,
    bulletCount: bullets.length,
    actionVerbRatio: bullets.length > 0 ? Math.round((actionVerbCount / bullets.length) * 100) : 0,
    starScore,
    technicalDepth,
    leadership,
    yearsOfExperience,
    highlights,
  }
}

export function scoreExperience(analysis: ExperienceAnalysis): CategoryInput {
  const { entries, metricsCount, bulletCount, actionVerbRatio, starScore, technicalDepth, leadership } = analysis
  let score = 0

  if (entries >= 2) score += 20
  else if (entries === 1) score += 10

  if (bulletCount >= 6) score += 15
  else if (bulletCount > 0) score += 8

  if (metricsCount >= 4) score += 20
  else if (metricsCount >= 1) score += 10

  if (actionVerbRatio >= 70) score += 15
  else if (actionVerbRatio >= 40) score += 8
  else if (bulletCount > 0) score += 3

  if (leadership) score += 10
  if (technicalDepth >= 40) score += 15
  else if (technicalDepth >= 15) score += 8

  let feedback = ""
  if (entries === 0) feedback = "No work experience detected. Add your roles with responsibilities and quantified achievements."
  else if (score >= 75) feedback = "Excellent experience section with quantified results, strong action verbs and technical depth."
  else if (score >= 50) feedback = "Good experience content. Strengthen it by adding metrics (%, $, time saved) and replacing 'responsible for' with action verbs."
  else feedback = "Experience section needs work: use action verbs, add measurable outcomes, and include technologies used in each role."

  return {
    key: "experience",
    name: "Experience Quality",
    weight: 18,
    score: clamp(score),
    feedback,
    details: { entries, metricsCount, bulletCount, actionVerbRatio, technicalDepth, leadership, starScore },
  }
}
