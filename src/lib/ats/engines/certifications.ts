import type { ResumeData } from "@/types"
import { clamp } from "../helpers"
import type { CategoryInput } from "../types"

function extractCertificationText(resume: ResumeData, rawText: string): string {
  if (resume.certifications && resume.certifications.length > 0) {
    return resume.certifications
      .flatMap((c) => [c.name ?? "", c.issuer ?? "", c.date ?? "", c.url ?? ""])
      .join("\n")
  }
  const lines = rawText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0)
  const out: string[] = []
  let capture = false
  for (const line of lines) {
    if (/^(certifications|certificates|professional\s+certifications|courses|licenses?|licenses\s*&?\s*certifications):?$/i.test(line)) {
      capture = true
      continue
    }
    if (capture) {
      if (/^(experience|education|skills|projects|achievements|awards|languages|references):?$/i.test(line)) break
      out.push(line)
    }
  }
  return out.join("\n")
}

const CREDIBLE_ISSUERS = [
  "aws", "amazon", "azure", "microsoft", "google", "gcp", "aws certified", "coursera", "udemy", "edx",
  "linkedin", "oracle", "cisco", "compTIA", "comptia", "pmp", "scrum", "pmi", "meta", "ibm", "databricks",
  "tensorflow", "kubernetes", "cncf", "salesforce", "splunk", "cloudera", "red hat", "iso",
]

export function scoreCertifications(resume: ResumeData, rawText: string): CategoryInput {
  const certText = extractCertificationText(resume, rawText)
  const parsed = resume.certifications?.length ?? 0
  const total = Math.max(parsed, certText.length > 0 ? 1 : 0)
  let score = 0

  if (total >= 2) score += 35
  else if (total === 1) score += 20

  const credibleCount = CREDIBLE_ISSUERS.filter((issuer) => certText.toLowerCase().includes(issuer.toLowerCase())).length
  if (credibleCount > 0) score += 25
  else if (total > 0) score += 8

  const hasDate = /\b(19|20)\d{2}\b/.test(certText)
  if (hasDate) score += 15

  const names: string[] = []
  if (resume.certifications) names.push(...resume.certifications.map((c) => c.name ?? ""))
  if (total === 0) names.push("")
  const relevant = names.some((n) => /(engineer|developer|cloud|data|ai|machine|web|full.?stack|devops|security|analyst)/i.test(n))
  if (relevant) score += 10

  const recent = /(20(2[0-9]))/.test(certText) && !/20(0[0-9]|1[0-9])/.test(certText)
  if (recent) score += 15

  let feedback = ""
  if (total === 0) feedback = "No certifications found. Add relevant certifications (e.g. AWS, Azure, Google, or Coursera/edX specializations)."
  else if (score >= 70) feedback = "Good set of certifications from credible issuers, with dates and relevance to your field."
  else if (score >= 40) feedback = "Certifications are listed. Add issuer names and completion dates to increase credibility."
  else feedback = "Strengthen this section by including credible issuers and recent completion dates."

  return {
    key: "certifications",
    name: "Certifications",
    weight: 5,
    score: clamp(score),
    feedback,
    details: { total, credibleCount, hasDate },
  }
}
