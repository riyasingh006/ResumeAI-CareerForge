import type { ImpactReport, ResumeData } from "@/types"
import { countMetrics, getBullets, getLines, tokenize } from "./helpers"
import { STRONG_ACTION_VERBS, LEADERSHIP_VERBS, QUANTIFIED_WORDS } from "./lexicon"

export function analyzeImpact(resume: ResumeData, rawText: string): { report: ImpactReport; score: number } {
  const text = rawText ?? ""
  const bullets = getBullets(text).map((b) => b.text)
  const allText = [
    ...resume.experience.flatMap((e) => [e.description, ...e.highlights]),
    ...resume.projects.flatMap((p) => [p.description, ...p.highlights]),
    ...resume.achievements,
    ...(resume.awards ?? []),
    ...bullets,
  ]
    .filter((s) => s && s.length > 3)
    .join("\n")

  const metricCount = countMetrics(text)
  const metricTypes: string[] = []
  if (/%/.test(text)) metricTypes.push("percentage")
  if (/[$€£]/.test(text)) metricTypes.push("currency")
  if (/\d+\s*(ms|seconds|minutes|hours|days|weeks|months)\b/i.test(text)) metricTypes.push("time")
  if (/\d+\s*(x|times|users|clients|customers|requests|records|downloads|members|transactions)\b/i.test(text)) metricTypes.push("scale/volume")

  const strongVerbSet = new Set(STRONG_ACTION_VERBS.map((v) => v.toLowerCase()))
  const leadershipVerbSet = new Set(LEADERSHIP_VERBS.map((v) => v.toLowerCase()))
  const quantifiedSet = new Set(QUANTIFIED_WORDS.map((v) => v.toLowerCase()))

  let bulletCount = 0
  let strongVerbBullets = 0
  let metricBullets = 0
  let leadershipBullets = 0
  let quantifiedBullets = 0

  for (const b of bullets) {
    bulletCount++
    const words = tokenize(b)
    const startsWithStrong = STRONG_ACTION_VERBS.some((v) => b.toLowerCase().startsWith(v.toLowerCase() + " ") || b.toLowerCase().startsWith(v.toLowerCase() + "ed ") || b.toLowerCase().startsWith(v.toLowerCase() + "ing "))
    if (startsWithStrong || words.some((w) => strongVerbSet.has(w))) strongVerbBullets++
    if (countMetrics(b) > 0 || /%|[$€£]|\d[\d,.]+\s*(x|users|clients|records|downloads|ms|seconds|times)\b/i.test(b)) metricBullets++
    if (words.some((w) => leadershipVerbSet.has(w))) leadershipBullets++
    if (words.some((w) => quantifiedSet.has(w))) quantifiedBullets++
  }

  const bulletsWithVerbs = bulletCount > 0 ? strongVerbBullets / bulletCount : 0

  let score = 0
  if (metricCount === 0) score += 0
  else if (metricCount <= 2) score += 25
  else if (metricCount <= 5) score += 45
  else if (metricCount <= 9) score += 55
  else score += 60

  score += Math.min(10, metricTypes.length * 5)
  score += Math.round(bulletsWithVerbs * 20)
  score += Math.min(10, quantifiedBullets * 2.5)

  if (bulletCount === 0) score = Math.min(score, 30)
  score = Math.max(0, Math.min(100, score))

  const achievements = allText.split("\n").filter((s) => countMetrics(s) > 0 || /%|[$€£]|\d+x/.test(s)).slice(0, 10)
  const highlights = bullets
    .filter((b) => countMetrics(b) > 0 || /%|[$€£]/.test(b) || strongVerbSet.has(tokenize(b)[0] ?? ""))
    .slice(0, 8)

  const report: ImpactReport = {
    impactScore: score,
    metricCount,
    metricTypes,
    achievements,
    highlights,
  }

  return { report, score }
}
