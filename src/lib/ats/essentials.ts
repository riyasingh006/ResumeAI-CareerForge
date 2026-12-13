import type { EssentialCheck, ParsabilityReport, ResumeData } from "@/types"
import { wordCount, getLines } from "./helpers"
import { hasSemanticMatch } from "./semantics"

const STANDARD_HEADERS = [
  "summary", "objective", "experience", "work experience", "education", "skills",
  "projects", "certifications", "achievements", "awards", "education",
]

function tableLikeText(text: string): boolean {
  const lines = getLines(text)
  return lines.filter((l) => l.includes("\t")).length > 0 ||
    lines.filter((l) => l.includes("  ") && l.split(/\s{2,}/).length >= 4 && l.length < 80).length > 0
}

export function analyzeEssentials(
  resume: ResumeData,
  rawText: string,
  parsability: ParsabilityReport
): { checks: EssentialCheck[]; score: number } {
  const text = rawText ?? ""
  const lower = text.toLowerCase()
  const words = wordCount(text)
  const checks: EssentialCheck[] = []

  const name = resume.personalInfo.name?.trim() ?? ""
  const email = resume.personalInfo.email ?? ""
  const phone = resume.personalInfo.phone ?? ""
  const linkedin = resume.personalInfo.linkedin ?? ""

  checks.push({
    id: "contact-name",
    label: "Full name is present and readable",
    status: name.length >= 2 ? "pass" : "fail",
    severity: "high",
    explanation: name ? `Name "${name}" extracted as text.` : "No candidate name was found at the top of the resume.",
    recommendation: "Place your full name as the first line of the resume.",
  })

  checks.push({
    id: "contact-email",
    label: "Professional email address present",
    status: /^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(email) ? "pass" : "fail",
    severity: "high",
    explanation: email ? `Email "${email}" is extractable.` : "No valid email address was found.",
    recommendation: "Add a professional email address (firstname.lastname@domain.com) under your name.",
  })

  checks.push({
    id: "contact-phone",
    label: "Phone number present",
    status: phone ? "pass" : "warning",
    severity: "medium",
    explanation: phone ? "Phone number extracted." : "No phone number found.",
    recommendation: "Add a contact phone number so recruiters can reach you directly.",
  })

  checks.push({
    id: "contact-linkedin",
    label: "LinkedIn / professional profile link present",
    status: linkedin ? "pass" : "warning",
    severity: "low",
    explanation: linkedin ? "LinkedIn profile URL found." : "No LinkedIn or professional profile URL found.",
    recommendation: "Add your LinkedIn URL — many recruiters check it before a call.",
  })

  checks.push({
    id: "machine-readable-contact",
    label: "Contact details are machine-readable text (not images)",
    status: parsability.contactReadable ? "pass" : "fail",
    severity: "high",
    explanation: parsability.contactReadable
      ? "Contact details appear as text the ATS can read."
      : "Contact details could not be reliably extracted as text.",
    recommendation: "Ensure contact details are typed text, not an image or graphic.",
  })

  checks.push({
    id: "single-column",
    label: "Layout is single-column / ATS-friendly (no tables or columns)",
    status: !tableLikeText(text) ? "pass" : "fail",
    severity: "high",
    explanation: tableLikeText(text)
      ? "Content appears to be arranged in tables or multiple columns, which many ATS parsers read in the wrong order."
      : "Layout appears to be a simple single-column format.",
    recommendation: "Use a single-column layout without tables or text boxes.",
  })

  checks.push({
    id: "standard-headers",
    label: "Standard section headings used",
    status: STANDARD_HEADERS.some((h) => hasSemanticMatch(h, text).matched) ? "pass" : "warning",
    severity: "medium",
    explanation: "Common headings like 'Experience', 'Education', 'Skills' help ATS parsers segment the resume.",
    recommendation: "Use conventional headings instead of creative ones.",
  })

  checks.push({
    id: "work-history-dates",
    label: "Work history dates are present",
    status: resume.experience.some((e) => e.startDate || e.endDate) ? "pass" : "warning",
    severity: "high",
    explanation: resume.experience.some((e) => e.startDate || e.endDate)
      ? "At least one role has date information."
      : "No dates found for work experience entries.",
    recommendation: "Add month/year (or year) start and end dates to every role.",
  })

  checks.push({
    id: "dates-standard",
    label: "Dates use standard parseable formats (e.g. Jan 2020)",
    status: /\b(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?\s+(?:19|20)\d{2}\b/i.test(text) || /\b(?:19|20)\d{2}\b/.test(text) ? "pass" : "warning",
    severity: "medium",
    explanation: "Standard date formats are parsed reliably; ambiguous or graphic dates can be missed.",
    recommendation: "Use Month YYYY (e.g. 'Mar 2021 - Present') rather than custom formats.",
  })

  checks.push({
    id: "no-images-important",
    label: "No critical information stored only in images",
    status: !parsability.imageOnly ? "pass" : "fail",
    severity: "high",
    explanation: parsability.imageOnly
      ? "The resume appears to be image-only, which cannot be parsed by most ATS systems."
      : "Content is extractable text.",
    recommendation: "Export your resume as selectable text PDF — never scan or flatten it.",
  })

  checks.push({
    id: "length",
    label: "Resume length is ATS-appropriate (1-3 pages)",
    status: words >= 100 && words <= 1200 ? "pass" : words > 1200 ? "fail" : "warning",
    severity: "medium",
    explanation: `${words} words found (about ${Math.ceil(words / 450)} page${words >= 900 ? "s" : ""}).`,
    recommendation: "Keep the resume between 1 and 3 pages depending on experience level.",
  })

  checks.push({
    id: "no-duplicate",
    label: "No duplicated sections or repeated content",
    status: !parsability.issues.some((i) => /duplicated/i.test(i)) ? "pass" : "warning",
    severity: "medium",
    explanation: "Duplicated sections can confuse parsers and look careless to recruiters.",
    recommendation: "Remove repeated sections and keep one of each section.",
  })

  checks.push({
    id: "bullets",
    label: "Bullet points are consistently formatted",
    status: /[•▪●◦‣–—-]|\d+[.)]\s+[A-Z]/.test(text) ? "pass" : "warning",
    severity: "low",
    explanation: "Consistent bullet markers help parsers split achievements into items.",
    recommendation: "Use a single bullet style throughout.",
  })

  checks.push({
    id: "reading-order",
    label: "Content reads in logical order (contact → summary → experience)",
    status: parsability.readingOrderLogical ? "pass" : "fail",
    severity: "medium",
    explanation: parsability.readingOrderLogical
      ? "Text order appears logical for a resume."
      : "The parsed text order does not look like a standard resume.",
    recommendation: "Order sections: Contact, Summary, Experience, Education, Skills.",
  })

  const points = checks.reduce((sum, c) => sum + (c.status === "pass" ? 1 : c.status === "warning" ? 0.5 : 0), 0)
  const score = Math.round((points / checks.length) * 100)

  return { checks, score }
}
