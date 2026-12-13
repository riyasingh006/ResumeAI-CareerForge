import { CATEGORY_WEIGHTS, CATEGORY_ORDER, JD_DEPENDENT_CATEGORIES, SCORE_BANDS, SCORE_LABEL_GENERAL, SCORE_LABEL_JOB } from "./config"

export interface ScoreCategoryResult {
  name: string
  score: number
  weight: number
  feedback: string
}

export function effectiveWeights(hasJd: boolean): Record<string, number> {
  const out: Record<string, number> = {}
  if (hasJd) {
    for (const name of CATEGORY_ORDER) out[name] = CATEGORY_WEIGHTS[name] ?? 0
    return out
  }
  const dropped = JD_DEPENDENT_CATEGORIES.reduce((s, name) => s + (CATEGORY_WEIGHTS[name] ?? 0), 0)
  const scale = 100 / (100 - dropped)
  for (const name of CATEGORY_ORDER) {
    if (JD_DEPENDENT_CATEGORIES.includes(name)) continue
    out[name] = Math.round(((CATEGORY_WEIGHTS[name] ?? 0) * scale) * 100) / 100
  }
  return out
}

export function weightedFinalScore(categories: ScoreCategoryResult[]): number {
  const totalWeight = categories.reduce((s, c) => s + c.weight, 0)
  if (totalWeight === 0) return 0
  const weighted = categories.reduce((s, c) => s + c.score * c.weight, 0)
  return Math.round(weighted / totalWeight)
}

export function scoreBand(score: number): string {
  for (const band of SCORE_BANDS) {
    if (score >= band.min && score <= band.max) return band.band
  }
  return SCORE_BANDS[SCORE_BANDS.length - 1].band
}

export function scoreLabel(hasJd: boolean): string {
  return hasJd ? SCORE_LABEL_JOB : SCORE_LABEL_GENERAL
}

export function scoreExplanation(hasJd: boolean): string {
  return hasJd
    ? "This score estimates how well your resume matches the provided job description based on simulated ATS parsing, keyword and semantic matching, and content analysis. It is an estimate, not a guarantee of ATS or recruiter outcomes."
    : "This score estimates how ATS-friendly your resume is in general, based on simulated parsing, structure, content, and presentation. It is an estimate, not a guarantee of ATS or recruiter outcomes."
}

export function orderCategories(
  results: Record<string, number>,
  hasJd: boolean,
  weights: Record<string, number>
): ScoreCategoryResult[] {
  const names = CATEGORY_ORDER.filter((name) => hasJd || !JD_DEPENDENT_CATEGORIES.includes(name))
  return names.map((name) => ({
    name,
    score: results[name] ?? 0,
    weight: weights[name] ?? 0,
    feedback: "",
  }))
}
