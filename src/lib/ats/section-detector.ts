import { getLines, countOccurrences, unique } from "./helpers"
import type { SectionReport, FormatReport } from "./types"

interface SectionAlias {
  key: string
  patterns: RegExp[]
}

const SECTION_ALIASES: SectionAlias[] = [
  { key: "summary", patterns: [/^professional\s+summary$/i, /^summary$/i, /^career\s+objective$/i, /^objective$/i, /^profile$/i, /^about\s+me$/i, /^personal\s+profile$/i, /^executive\s+summary$/i] },
  { key: "experience", patterns: [/^work\s+experience$/i, /^experience$/i, /^professional\s+experience$/i, /^employment\s+history$/i, /^work\s+history$/i, /^relevant\s+experience$/i, /^career\s+history$/i, /^employment$/i, /^professional\s+background$/i] },
  { key: "projects", patterns: [/^projects$/i, /^personal\s+projects$/i, /^key\s+projects$/i, /^project\s+experience$/i, /^featured\s+projects$/i, /^academic\s+projects$/i, /^selected\s+projects$/i, /^project\s+work$/i] },
  { key: "education", patterns: [/^education$/i, /^academic\s+background$/i, /^academic\s+history$/i, /^educational\s+qualifications$/i, /^schooling$/i] },
  { key: "skills", patterns: [/^skills$/i, /^technical\s+skills$/i, /^core\s+competencies$/i, /^technologies$/i, /^tech\s+stack$/i, /^areas\s+of\s+expertise$/i, /^professional\s+skills$/i, /^competencies$/i, /^toolbox$/i, /^skill\s+set$/i] },
  { key: "certifications", patterns: [/^certifications$/i, /^certificates$/i, /^professional\s+certifications$/i, /^courses$/i, /^certification\s+&?\s*training$/i, /^licenses\s*&?\s*certifications$/i, /^licenses$/i] },
  { key: "achievements", patterns: [/^achievements$/i, /^awards$/i, /^honors\s*&?\s*awards$/i, /^awards\s*&?\s*honors$/i, /^accomplishments$/i, /^recognitions$/i, /^achievements\s*&?\s*awards$/i, /^honours$/i] },
  { key: "languages", patterns: [/^languages$/i, /^language\s+proficiency$/i, /^spoken\s+languages$/i] },
  { key: "publications", patterns: [/^publications$/i, /^papers$/i, /^research$/i, /^research\s+experience$/i, /^thesis$/i] },
  { key: "references", patterns: [/^references$/i, /^referees$/i] },
  { key: "interests", patterns: [/^interests$/i, /^hobbies$/i, /^activities$/i, /^volunteer$/i, /^volunteering$/i, /^extracurricular$/i, /^extracurriculars$/i] },
]

const CANONICAL_SECTIONS = ["summary", "experience", "projects", "education", "skills", "certifications", "achievements", "languages", "publications", "references", "interests"]

const HEADING_STYLE_ISSUE_PATTERNS = [
  /^[a-z][a-z ]+$/,
  /^[A-Z][a-zA-Z]*\s*:/,
  /\d+\)\s*(summary|experience|skills)/i,
]

function matchSection(line: string): string | null {
  const stripped = line.replace(/[:.]+$/, "").trim()
  if (stripped.length === 0 || stripped.length > 60) return null
  for (const alias of SECTION_ALIASES) {
    for (const re of alias.patterns) {
      if (re.test(stripped)) return alias.key
    }
  }
  return null
}

export function analyzeSections(rawText: string): SectionReport {
  const lines = getLines(rawText)
  const headings: SectionReport["headings"] = []
  const seen = new Set<string>()

  lines.forEach((line, idx) => {
    const key = matchSection(line)
    if (key) {
      if (!seen.has(key)) {
        seen.add(key)
        headings.push({ name: key, original: line, line: idx + 1 })
      }
    }
  })

  const present = headings.map((h) => h.name)
  const missing = CANONICAL_SECTIONS.filter((s) => !present.includes(s))

  const headingIssues: string[] = []
  const actualHeadings = new Set<string>()
  for (const h of headings) actualHeadings.add(h.original.replace(/[:.]+$/, "").toLowerCase())
  if (headings.length === 0) {
    headingIssues.push("No clear section headings detected. ATS parsers rely on standard headings like 'Work Experience', 'Skills' and 'Education' to extract information.")
  }

  let headingCapIssues = 0
  let headingPunctIssues = 0
  for (const line of lines) {
    const stripped = line.replace(/[:.]+$/, "").trim()
    if (matchSection(line) && /^[a-z]/.test(stripped)) headingCapIssues++
    if (matchSection(line) && /^[a-z][a-z]+$/.test(stripped) && stripped.length < 30) headingCapIssues++
    if (matchSection(line) && /:\s*$/.test(line)) headingPunctIssues++
  }
  if (headingCapIssues > 0 && headingCapIssues >= 2) headingIssues.push("Some section headings are not capitalized consistently. Use consistent title case or ALL CAPS for headings.")
  if (headingPunctIssues > 1) headingIssues.push("Section headings appear to use inconsistent punctuation. Keep headings uniform (with or without colons) across the document.")

  const layoutIssues: string[] = []
  const tabCount = lines.filter((l) => l.includes("\t")).length
  if (tabCount > 0) layoutIssues.push("Tabs detected in the document. Replace tabs with single spaces to keep alignment consistent for ATS parsers.")

  let maxLineLen = 0
  for (const line of lines) maxLineLen = Math.max(maxLineLen, line.length)
  if (maxLineLen > 220) layoutIssues.push("Some lines are unusually long. Keep bullet points under 2 lines for readability and better ATS parsing.")

  let pipeCount = 0
  for (const line of lines) {
    const pipes = (line.match(/\|/g) ?? []).length
    if (pipes >= 2) pipeCount++
  }
  if (pipeCount > 4) layoutIssues.push("Multiple pipe separators detected, often caused by tables or columns. Single-column layouts parse most reliably.")

  const dateLines = lines.filter((l) => /(19|20)\d{2}/.test(l))
  if (present.includes("experience") && dateLines.length === 0) {
    layoutIssues.push("No dates found near work experience entries. Include month/year ranges for each role.")
  }

  return { present, missing, headings, headingIssues, layoutIssues }
}

export function analyzeFormat(rawText: string): FormatReport {
  const lines = getLines(rawText)
  const wordCount = rawText.split(/\s+/).filter((w) => w.length > 0).length
  const lineCount = lines.length
  const estimatedPages = Math.max(1, Math.ceil(wordCount / 450))
  const bullets = lines.filter((l) => /^([•▪●◦‣–—-]|\d+[.)]|[a-z][.)])\s+/i.test(l))
  const bulletMarkers = bullets.map((b) => b[0]).filter((c) => c !== undefined && c !== null)
  const uniqueMarkers = new Set(bulletMarkers.map((c) => c)).size
  const bulletStyle = bullets.length === 0 ? "none" : uniqueMarkers <= 1 ? "consistent" : "mixed"

  const singleColumn = !lines.some((l) => (l.split(/\s{3,}/).length > 1 || l.includes("|")) && !/^https?:\/\//i.test(l))
  const hasTables = lines.filter((l) => l.includes("|")).length > 3
  const hasColumns = !singleColumn && !hasTables

  let hasIcons = false
  let hasImages = false
  for (const line of lines) {
    if (/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{2190}-\u{2BFF}]/u.test(line)) hasIcons = true
    if (/\[IMAGE\]|\[LOGO\]|\[PICTURE\]|\[PHOTO\]/i.test(line)) hasImages = true
  }

  let headingStyleConsistent = true
  const headingCaps = new Set<string>()
  const headingTexts: string[] = []
  for (const line of lines) {
    const stripped = line.replace(/[:.]+$/, "").trim()
    if (SECTION_ALIASES.some((s) => s.patterns.some((re) => re.test(stripped)))) {
      headingTexts.push(stripped)
      if (/^[A-Z]/.test(stripped)) headingCaps.add("upper")
      else headingCaps.add("lower")
    }
  }
  if (headingCaps.size > 1) headingStyleConsistent = false

  const issues: string[] = []
  if (estimatedPages > 2) issues.push(`Resume is approximately ${estimatedPages} pages. Recruiters typically spend under 10 seconds on the first screen; keep it to 1-2 pages.`)
  if (hasTables) issues.push("Tables detected. Tables are commonly misparsed by ATS systems; use a simple single-column layout instead.")
  if (hasColumns) issues.push("Multi-column layout detected. Columns can cause ATS parsers to read content out of order.")
  if (hasIcons) issues.push("Icons or emojis detected. They render as garbled characters in many ATS systems.")
  if (hasImages) issues.push("Embedded images detected. ATS parsers cannot read text inside images.")
  if (bulletStyle === "mixed") issues.push("Bullet styles are inconsistent (mix of dashes, dots and numbers). Use one consistent bullet style.")
  if (bulletStyle === "none" && wordCount > 120) issues.push("No bullet points found. Bullet points make skills and achievements scannable for both recruiters and ATS parsers.")
  if (!headingStyleConsistent) issues.push("Section heading capitalization is inconsistent. Use the same casing style for all headings.")

  const checklist = [
    { label: "1-2 pages", passed: estimatedPages <= 2 },
    { label: "Single column layout", passed: singleColumn },
    { label: "No tables", passed: !hasTables },
    { label: "No icons or emojis", passed: !hasIcons },
    { label: "Consistent bullet style", passed: bulletStyle === "consistent" || bulletStyle === "none" },
    { label: "Standard section headings", passed: headingTexts.length > 0 },
    { label: "Consistent heading casing", passed: headingStyleConsistent },
  ]

  return {
    estimatedPages,
    wordCount,
    lineCount,
    bulletStyle,
    bulletCount: bullets.length,
    hasColumns,
    hasTables,
    hasIcons,
    hasImages,
    headingStyleConsistent,
    singleColumn,
    issues,
    checklist,
  }
}
