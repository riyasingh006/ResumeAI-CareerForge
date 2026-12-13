import type { ParsabilityReport, ResumeData } from "@/types"
import { getLines, wordCount, countOccurrences } from "./helpers"
import { hasSemanticMatch } from "./semantics"

interface ParsabilityCheck {
  id: string
  label: string
  passed: boolean
  weight: number
}

const SECTION_HEADER_NAMES = [
  "education", "experience", "skills", "projects", "certifications", "achievements",
  "awards", "languages", "publications", "summary", "objective", "contact", "work experience",
]

function detectGarbled(text: string): boolean {
  const garbled = (text.match(/[ÃâÂçéêà]+/g) ?? []).length
  const replacement = (text.match(/\uFFFD/g) ?? []).length
  return garbled > 10 || replacement > 5
}

function detectImageLike(resume: ResumeData, text: string): boolean {
  const words = wordCount(text)
  const lines = getLines(text)
  const shortLines = lines.filter((l) => l.length > 0 && l.length < 3).length
  if (/(no text|cannot extract|unable to parse|scan failed|\[image\]|\[scanned\])/i.test(text)) return true
  if (words === 0) return true
  if (lines.length > 0 && words / Math.max(1, lines.length) < 2.5 && shortLines / Math.max(1, lines.length) > 0.5) return true
  return resume.personalInfo.name === "" && words < 40
}

export function analyzeParsability(resume: ResumeData, rawText: string): { report: ParsabilityReport; score: number } {
  const text = rawText ?? ""
  const lines = getLines(text)
  const words = wordCount(text)
  const lower = text.toLowerCase()

  const imageOnly = detectImageLike(resume, text)
  const textExtractable = words >= 60 && !imageOnly
  const contactReadable = !!resume.personalInfo.email || countOccurrences(lower, "@") > 0 || /(\+\d{1,3}[\s.-]?)?\(?\d{3}\)?[\s.-]?\d{3}[\s.-]?\d{4}/.test(text)
  const headingsRecognizable = SECTION_HEADER_NAMES.some((h) => hasSemanticMatch(h, text).matched)
  const datesRecognizable = /\b(19|20)\d{2}\b/.test(text)
  const experienceDetected = resume.experience.length > 0 || /\b(?:experience|employment history|work history)\b/i.test(text)
  const educationDetected = resume.education.length > 0 || /\b(?:bachelor|master|ph\.?d|degree|university)\b/i.test(text)
  const skillsDetected = resume.skills.length > 0 || /\b(?:skills|technologies|stack|competencies)\b/i.test(text)
  const urlsReadable = /https?:\/\/[^\s]+\.[^\s]{2,}/.test(text) || /github\.com\/[^\s]/.test(text) || /linkedin\.com\/in\/[^\s]/.test(text)

  const singleLineBlob = lines.length <= 3 && words > 400
  const tableLike = (lines.filter((l) => (l.match(/\t/) || []).length > 0).length > 0) ||
    (lines.filter((l) => l.split(" ").length > 2 && l.split(/\s+/).length === l.split(/[ ]{2,}/).length && l.includes("  ")).length > 0)
  const textBoxArtifacts = /<(?:tspan|text|textbox|rect|flowRoot)|&#x|&amp;nbsp;/.test(text)
  const headerFooterRepeat = (() => {
    const counts = new Map<string, number>()
    for (const l of lines.slice(0, 60)) {
      if (l.length < 30) counts.set(l, (counts.get(l) ?? 0) + 1)
    }
    for (const [l, c] of counts) if (c >= 4) return true
    return false
  })()
  const duplicatedSections = (() => {
    let dup = 0
    for (const h of SECTION_HEADER_NAMES) {
      if (countOccurrences(lower, h) > 1) dup++
    }
    return dup > 1
  })()
  const garbled = detectGarbled(text)
  const tooLong = words > 1200
  const tooShort = words < 100
  const bulletsPreserved = /[•▪●◦‣–—-]|\d+[.)]\s+[A-Z]/.test(text)
  const urlBroken = /https?:\/\/[^\s]*\s{2,}[^\s]/.test(text.replace(/\s+/g, " "))
  const acronymHeavy = (() => {
    const acro = (text.match(/\b[A-Z]{3,}\b/g) ?? []).length
    return acro > 15
  })()

  const checks: ParsabilityCheck[] = [
    { id: "image-only", label: "Resume is not an image-only scan; text is extractable", passed: !imageOnly, weight: 0.15 },
    { id: "text-extractable", label: "Enough readable text was extracted for analysis", passed: textExtractable, weight: 0.12 },
    { id: "contact-readable", label: "Contact details (email/phone) are machine-readable", passed: contactReadable, weight: 0.05 },
    { id: "headings", label: "Section headings are recognized as text", passed: headingsRecognizable, weight: 0.08 },
    { id: "dates", label: "Dates are formatted in a standard, parseable format", passed: datesRecognizable, weight: 0.05 },
    { id: "experience", label: "Work experience section is detected", passed: experienceDetected, weight: 0.05 },
    { id: "education", label: "Education section is detected", passed: educationDetected, weight: 0.05 },
    { id: "skills", label: "Skills section is detected", passed: skillsDetected, weight: 0.05 },
    { id: "urls", label: "Links (GitHub/LinkedIn/portfolio) are readable text", passed: urlsReadable, weight: 0.03 },
    { id: "no-tables", label: "No critical information is trapped in tables", passed: !tableLike, weight: 0.05 },
    { id: "no-textbox", label: "No content hidden in text boxes or graphics", passed: !textBoxArtifacts, weight: 0.04 },
    { id: "no-header-footer", label: "Repeated headers/footers do not hide content", passed: !headerFooterRepeat, weight: 0.03 },
    { id: "no-duplicate-sections", label: "Sections are not duplicated", passed: !duplicatedSections, weight: 0.03 },
    { id: "no-garbled", label: "No garbled/encoding characters present", passed: !garbled, weight: 0.03 },
    { id: "length-ok", label: "Length is within recruiter-friendly limits (1-3 pages)", passed: !tooLong, weight: 0.04 },
    { id: "length-min", label: "Resume is not too short to evaluate", passed: !tooShort, weight: 0.04 },
    { id: "line-breaks", label: "Line breaks preserved (not a single unreadable blob)", passed: !singleLineBlob, weight: 0.04 },
    { id: "bullets", label: "Bullet points are recognizable", passed: bulletsPreserved, weight: 0.03 },
    { id: "urls-intact", label: "URLs are not split across lines", passed: !urlBroken, weight: 0.02 },
    { id: "acronyms", label: "Not overloaded with unexplained acronyms", passed: !acronymHeavy, weight: 0.02 },
  ]

  const failed = checks.filter((c) => !c.passed)
  const totalWeight = checks.reduce((s, c) => s + c.weight, 0)
  const passWeight = checks.filter((c) => c.passed).reduce((s, c) => s + c.weight, 0)
  const rawScore = Math.round((passWeight / totalWeight) * 100)

  const issues = failed.map((c) => c.label)
  const checklist = checks.map((c) => ({ label: c.label, passed: c.passed }))

  const report: ParsabilityReport = {
    parseRate: rawScore,
    textExtractable,
    imageOnly,
    contactReadable,
    headingsRecognizable,
    datesRecognizable,
    experienceDetected,
    educationDetected,
    skillsDetected,
    urlsReadable,
    readingOrderLogical: !singleLineBlob && !imageOnly,
    issues,
    checklist,
  }

  return { report, score: rawScore }
}
