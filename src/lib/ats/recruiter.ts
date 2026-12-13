import type { ResumeData } from "@/types"
import { getLines } from "./helpers"
import type { ParsabilityReport } from "@/types"

export interface RecruiterCheck {
  label: string
  passed: boolean
  note: string
}

export function analyzeRecruiterReadiness(
  resume: ResumeData,
  rawText: string,
  parsability: ParsabilityReport,
  contentIssues: number,
  metricCount: number
): { score: number; checks: RecruiterCheck[] } {
  const text = rawText ?? ""
  const lines = getLines(text)
  const checks: RecruiterCheck[] = []

  const name = resume.personalInfo.name?.trim() ?? ""
  const email = resume.personalInfo.email ?? ""
  const phone = resume.personalInfo.phone ?? ""
  const linkedin = resume.personalInfo.linkedin ?? ""

  checks.push({
    label: "Candidate name is the first element",
    passed: name.length >= 2 && (lines[0]?.toLowerCase().includes(name.toLowerCase().split(/\s+/)[0] ?? "") ?? false),
    note: name ? `Found "${name}".` : "No name found as the first line.",
  })

  checks.push({
    label: "Headline or summary near the top",
    passed: /\b(?:summary|objective|professional profile|about me|headline)\b/i.test(lines.slice(0, 12).join(" ")),
    note: "A 2-3 line headline/summary under your name helps recruiters scan faster.",
  })

  checks.push({
    label: "Contact details visible in the header",
    passed: !!(email || phone) && lines.slice(0, 5).join(" ").includes(email || phone || "zzz"),
    note: email || phone ? "Email/phone present near the top." : "No email or phone found near the top.",
  })

  checks.push({
    label: "Job titles listed for every role",
    passed: resume.experience.length === 0 || resume.experience.every((e) => e.position && e.position.trim().length > 1),
    note: `${resume.experience.filter((e) => e.position).length}/${resume.experience.length} roles have a job title.`,
  })

  checks.push({
    label: "Company names listed for every role",
    passed: resume.experience.length === 0 || resume.experience.every((e) => e.company && e.company.trim().length > 1),
    note: `${resume.experience.filter((e) => e.company).length}/${resume.experience.length} roles have a company name.`,
  })

  checks.push({
    label: "Location shown for most roles",
    passed: resume.experience.length === 0 || resume.experience.filter((e) => e.location).length >= resume.experience.length * 0.5,
    note: "City/state for each role helps recruiters evaluate geographic fit.",
  })

  checks.push({
    label: "Employment dates on every role",
    passed: resume.experience.length === 0 || resume.experience.filter((e) => e.startDate || e.endDate).length === resume.experience.length,
    note: "Recruiters scan date ranges to gauge tenure and career progression.",
  })

  checks.push({
    label: "Quantified achievements visible",
    passed: metricCount >= 3,
    note: `${metricCount} measurable metric(s) found. Aim for 3+ in the first half of the resume.`,
  })

  checks.push({
    label: "Consistent bullet formatting",
    passed: /[•▪●◦‣–—-]|\d+[.)]\s+[A-Z]/.test(text),
    note: "Consistent bullets keep the resume scannable.",
  })

  checks.push({
    label: "Resume length is 1-2 pages",
    passed: /[^\s]+/.test(text) && text.split(/\s+/).length <= 900,
    note: "Recruiters skim ~6-10 seconds; a tight 1-2 page resume wins.",
  })

  checks.push({
    label: "Professional email address",
    passed: /^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(email),
    note: email ? `Using "${email}".` : "No email found.",
  })

  checks.push({
    label: "LinkedIn / portfolio link present",
    passed: !!linkedin || /https?:\/\/[^\s]/.test(text),
    note: linkedin ? "LinkedIn found." : "No professional link found.",
  })

  checks.push({
    label: "Not an image-only file",
    passed: !parsability.imageOnly,
    note: parsability.imageOnly ? "Image-only files cannot be searched or copied by recruiters." : "Text is searchable.",
  })

  checks.push({
    label: "Clean writing (few grammar/style issues)",
    passed: contentIssues <= 3,
    note: `${contentIssues} content issue(s) found. Recruiters notice errors immediately.`,
  })

  const passed = checks.filter((c) => c.passed).length
  const score = Math.round((passed / checks.length) * 100)

  return { score, checks }
}
