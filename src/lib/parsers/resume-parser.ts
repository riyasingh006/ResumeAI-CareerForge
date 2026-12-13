import type {
  ResumeData,
  PersonalInfo,
  Education,
  Experience,
  SkillCategory,
  SkillItem,
  Project,
  Certification,
} from "@/types"
import { generateId } from "@/lib/utils"

// ─── Email & Phone Patterns ─────────────────────────────────────────────────

const EMAIL_REGEX = /[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}/g
const PHONE_REGEX =
  /(?:\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}|(?:\+\d{1,3}[-.\s]?\d{7,14})/g
const URL_REGEX = /https?:\/\/[^\s]+/g

// ─── Section Alias Map ──────────────────────────────────────────────────────
// Maps heading aliases (lower-cased, punctuation stripped) to canonical keys.

const SECTION_ALIASES: Record<string, string[]> = {
  summary: [
    "summary",
    "professional summary",
    "career summary",
    "executive summary",
    "profile",
    "personal profile",
    "about",
    "about me",
  ],
  objective: ["objective", "career objective", "job objective"],
  experience: [
    "experience",
    "work experience",
    "professional experience",
    "relevant experience",
    "employment",
    "employment history",
    "work history",
    "career history",
    "professional history",
    "job experience",
  ],
  education: [
    "education",
    "academic background",
    "academic history",
    "educational background",
    "education & training",
    "education and training",
    "academics",
  ],
  skills: [
    "skills",
    "technical skills",
    "core competencies",
    "core skills",
    "technologies",
    "tech stack",
    "technical stack",
    "competencies",
    "toolbox",
    "key skills",
    "skills & competencies",
    "skills and competencies",
    "technical proficiencies",
    "technical expertise",
    "skills & tools",
    "skills and tools",
  ],
  projects: [
    "projects",
    "key projects",
    "notable projects",
    "selected projects",
    "personal projects",
    "project experience",
    "academic projects",
    "featured projects",
    "portfolio projects",
    "software projects",
    "side projects",
  ],
  certifications: [
    "certifications",
    "certificates",
    "licenses",
    "licenses & certifications",
    "licenses and certifications",
    "certifications & licenses",
    "certifications and licenses",
    "courses",
    "training",
    "professional certifications",
    "certification",
    "certifications & training",
    "certifications and training",
  ],
  achievements: [
    "achievements",
    "accomplishments",
    "achievements & awards",
    "achievements and awards",
    "recognitions",
    "achievements & recognition",
    "achievements and recognition",
  ],
  awards: [
    "awards",
    "honors",
    "honours",
    "awards & honors",
    "awards and honors",
    "awards & recognition",
    "awards and recognition",
    "awards & achievements",
    "awards and achievements",
  ],
  languages: ["languages", "language proficiency", "languages spoken", "language skills"],
  publications: [
    "publications",
    "papers",
    "research",
    "research experience",
    "publications & papers",
    "publications and papers",
    "research & publications",
  ],
  volunteer: [
    "volunteer",
    "volunteering",
    "volunteer experience",
    "volunteer work",
    "community involvement",
    "community service",
    "volunteering & community service",
  ],
  leadership: [
    "leadership",
    "leadership experience",
    "leadership roles",
    "positions of responsibility",
    "leadership & activities",
    "leadership and activities",
  ],
  internships: [
    "internships",
    "internship experience",
    "internship",
    "internships & co-op",
    "internships and co-op",
    "internship & co-op",
    "co-op",
    "co-ops",
    "summer internship",
  ],
  softskills: ["soft skills", "interpersonal skills", "transferable skills", "personal skills"],
  professional_development: [
    "professional development",
    "professional training",
    "professional development & training",
  ],
  interests: ["interests", "hobbies", "activities", "extracurricular", "extracurriculars"],
  references: ["references", "references available upon request"],
  additional: [
    "additional experience",
    "additional information",
    "other experience",
    "additional skills & interests",
    "additional activities",
  ],
}

const SECTION_KEYS = Object.keys(SECTION_ALIASES)

function canonicalSectionKey(trimmed: string): string | null {
  const line = trimmed.trim()
  if (line.length === 0 || line.length > 60) return null
  let clean = line.toLowerCase().replace(/\s+/g, " ").trim()
  clean = clean.replace(/^[\d#*.\-]+\s*/g, "")
  clean = clean.replace(/[:.*#_\-]+$/g, "").trim()
  if (clean.length === 0) return null
  for (const key of SECTION_KEYS) {
    if (SECTION_ALIASES[key].some((alias) => clean === alias)) return key
  }
  return null
}

// ─── Degree Patterns ────────────────────────────────────────────────────────

const DEGREE_PATTERNS = [
  /(?:bachelor(?:'?s)?|b\.?s\.?|b\.?a\.?|b\.?tech|b\.?e\.?|b\.?sc\.?)/i,
  /(?:master(?:'?s)?|m\.?s\.?|m\.?a\.?|m\.?tech|m\.?e\.?|m\.?ba\.?|m\.?sc\.?)/i,
  /(?:doctor(?:ate|al)?|ph\.?d\.?|d\.?phil\.?)/i,
  /(?:associate(?:'?s)?|a\.?s\.?|a\.?a\.?)/i,
  /(?:diploma|certificate|pg\s?dip)/i,
]

const FIELD_PATTERNS = [
  "computer science",
  "computer engineering",
  "software engineering",
  "information technology",
  "data science",
  "artificial intelligence",
  "machine learning",
  "electrical engineering",
  "electronics",
  "mechanical engineering",
  "civil engineering",
  "business administration",
  "mba",
  "finance",
  "economics",
  "mathematics",
  "statistics",
  "physics",
  "chemistry",
  "biology",
  "bioinformatics",
  "information systems",
  "network engineering",
  "cybersecurity",
  "cloud computing",
  "data analytics",
  "business analytics",
]

// ─── Skill Databases ────────────────────────────────────────────────────────

const TECHNICAL_SKILLS_DB: Record<string, string[]> = {
  Languages: [
    "JavaScript", "TypeScript", "Python", "Java", "C", "C++", "C#", "Go", "Rust",
    "Ruby", "PHP", "Swift", "Kotlin", "Scala", "R", "MATLAB", "Perl", "Lua",
    "Dart", "Elixir", "Haskell", "Clojure", "Groovy", "Objective-C",
  ],
  "Frontend Frameworks": [
    "React", "Next.js", "Vue.js", "Angular", "Svelte", "Nuxt.js", "Gatsby",
    "Remix", "Astro", "SolidJS", "Preact", "jQuery", "Bootstrap", "Tailwind CSS",
    "Material UI", "Chakra UI", "Ant Design", "Sass", "PostCSS", "Emotion",
  ],
  "Backend Frameworks": [
    "Node.js", "Express.js", "Fastify", "NestJS", "Koa.js", "Django", "Flask",
    "FastAPI", "Spring Boot", "ASP.NET", "Ruby on Rails", "Laravel", "Gin",
    "Actix", "Phoenix", "Echo", "Chi", "Fiber", "Strapi", "Hasura",
  ],
  Databases: [
    "PostgreSQL", "MySQL", "MongoDB", "Redis", "SQLite", "Elasticsearch",
    "DynamoDB", "Cassandra", "CouchDB", "Neo4j", "InfluxDB", "Firebase",
    "Supabase", "PlanetScale", "TimescaleDB", "ClickHouse", "MariaDB",
  ],
  "Cloud & DevOps": [
    "AWS", "Azure", "GCP", "Docker", "Kubernetes", "Terraform", "Ansible",
    "Jenkins", "GitHub Actions", "GitLab CI", "CircleCI", "Travis CI",
    "Nginx", "Apache", "Vagrant", "Prometheus", "Grafana", "Datadog",
    "New Relic", "Sentry", "CloudFormation", "Pulumi", "ArgoCD",
  ],
  "AI/ML": [
    "TensorFlow", "PyTorch", "Keras", "Scikit-learn", "Pandas", "NumPy",
    "OpenCV", "NLTK", "spaCy", "Hugging Face", "LangChain", "LlamaIndex",
    "XGBoost", "LightGBM", "JAX", "FastAI", "ONNX", "MLflow", "Weights & Biases",
  ],
  Testing: [
    "Jest", "Mocha", "Chai", "Cypress", "Playwright", "Selenium", "Pytest",
    "JUnit", "TestNG", "RSpec", "Postman", "K6", "JMeter", "Vitest",
    "React Testing Library", "Enzyme", "Supertest", "Storybook",
  ],
  "Data & Analytics": [
    "Apache Spark", "Apache Kafka", "Apache Airflow", "Tableau", "Power BI",
    "Looker", "dbt", "Snowflake", "BigQuery", "Redshift", "ETL",
    "Data Modeling", "Business Intelligence", "Apache Beam", "Flink",
  ],
  Mobile: [
    "React Native", "Flutter", "Swift", "Kotlin", "Xamarin", "Ionic",
    "Expo", "Android SDK", "iOS SDK", "SwiftUI", "Jetpack Compose",
  ],
  Other: [
    "Git", "GitHub", "GitLab", "Bitbucket", "Jira", "Confluence", "Figma",
    "Adobe XD", "REST API", "GraphQL", "gRPC", "WebSocket", "OAuth",
    "JWT", "Microservices", "Serverless", "CI/CD", "Agile", "Scrum",
  ],
}

const SOFT_SKILLS = [
  "Leadership", "Communication", "Problem Solving", "Team Management",
  "Project Management", "Critical Thinking", "Creativity", "Adaptability",
  "Time Management", "Collaboration", "Mentoring", "Negotiation",
  "Public Speaking", "Conflict Resolution", "Decision Making",
  "Strategic Planning", "Analytical Thinking", "Attention to Detail",
]

// ─── Role Keyword Database ──────────────────────────────────────────────────

const ROLE_KEYWORDS =
  "engineer|developer|manager|analyst|designer|architect|scientist|consultant|" +
  "specialist|coordinator|associate|administrator|director|lead|officer|head|" +
  "researcher|programmer|intern|executive|supervisor|advisor|advocate|trainer|" +
  "facilitator|strategist|planner|auditor|accountant|editor|writer|curator|" +
  "president|vice president|chair|treasurer|secretary|analyst|" +
  "ceo|cfo|cto|coo|cio|cmo|vp|svp|evp|founder|co-founder|cofounder|intern|assistant"

// ─── Date Utilities ─────────────────────────────────────────────────────────

const MONTHS_3 = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"]
const MONTH_SRC = "jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec"

const DATE_TOKEN_RE = new RegExp(
  "\\b((?:" + MONTH_SRC + ")[a-z]*)\\s*(\\d{4})(?!\\d)" +
    "|\\b(\\d{1,2})\\s*[/.-]\\s*(\\d{4})(?!\\d)" +
    "|\\b(spring|summer|fall|autumn|winter)\\s*(\\d{4})(?!\\d)" +
    "|\\b(\\d{4})(?!\\d)",
  "gi"
)
const PRESENT_TOKEN_RE = /\b(present|current|now)\b/gi

interface DateRangeInfo {
  start: string
  end: string
  current: boolean
  matched: string
}

function cap(s: string): string {
  return s.length > 0 ? s.charAt(0).toUpperCase() + s.slice(1) : s
}

function monthLabel(monthNumber: number): string {
  const m = MONTHS_3[monthNumber - 1]
  return m ? cap(m) : ""
}

function normalizeMonthName(raw: string): string {
  return cap(raw.toLowerCase().slice(0, 3))
}

function escapeRegex(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
}

function extractDateRange(text: string): DateRangeInfo | null {
  const tokens: { norm: string; start: number; end: number }[] = []

  const dateRe = new RegExp(DATE_TOKEN_RE.source, "gi")
  let m: RegExpExecArray | null
  while ((m = dateRe.exec(text)) !== null) {
    if (m[1]) {
      tokens.push({ norm: `${normalizeMonthName(m[1])} ${m[2]}`, start: m.index, end: m.index + m[0].length })
    } else if (m[3]) {
      const mon = Number(m[3])
      if (mon >= 1 && mon <= 12) {
        tokens.push({ norm: `${monthLabel(mon)} ${m[4]}`, start: m.index, end: m.index + m[0].length })
      }
    } else if (m[5]) {
      tokens.push({ norm: `${cap(m[5])} ${m[6]}`, start: m.index, end: m.index + m[0].length })
    } else if (m[7]) {
      tokens.push({ norm: m[7], start: m.index, end: m.index + m[0].length })
    }
  }

  const presRe = new RegExp(PRESENT_TOKEN_RE.source, "gi")
  while ((m = presRe.exec(text)) !== null) {
    tokens.push({ norm: "Present", start: m.index, end: m.index + m[0].length })
  }

  if (tokens.length === 0) return null
  tokens.sort((a, b) => a.start - b.start)

  for (let i = 0; i < tokens.length - 1; i++) {
    const between = text.slice(tokens[i].end, tokens[i + 1].start)
    if (/^\s*(?:to|until|through|till)\s*$/.test(between) || /^\s*[-–—]+\s*$/.test(between)) {
      return {
        start: tokens[i].norm,
        end: tokens[i + 1].norm,
        current: /present|current|now/i.test(tokens[i + 1].norm),
        matched: text.slice(tokens[i].start, tokens[i + 1].end),
      }
    }
  }

  const first = tokens[0]
  return {
    start: first.norm,
    end: "",
    current: false,
    matched: text.slice(first.start, first.end),
  }
}

function isDateOnlyLine(line: string): boolean {
  const range = extractDateRange(line)
  if (!range) return false
  const remainder = line.replace(range.matched, "").replace(/[|,;/()\[\]{}'"]/g, " ")
  return remainder.replace(/[\s.\-–—]+/g, "").length === 0
}

function isBullet(line: string): boolean {
  return /^[•▪●◦‣◆▸·*\-]\s*\S/.test(line.trim())
}

function stripBullet(line: string): string {
  return line.replace(/^[•▪●◦‣◆▸·*\-]\s*/, "").trim()
}

function isRoleLine(line: string): boolean {
  const trimmed = line.trim()
  const words = trimmed.split(/\s+/)
  if (words.length === 0 || words.length > 7) return false
  if (trimmed.length > 70) return false
  const last = words[words.length - 1].replace(/[,.:]$/, "")
  if (!new RegExp(`^(?:${ROLE_KEYWORDS})$`, "i").test(last)) return false
  for (const w of words) {
    const letters = w.replace(/[^A-Za-z]/g, "")
    if (letters.length === 0) continue
    if (!/^[A-Z][a-zA-Z]*$/.test(letters)) return false
  }
  return true
}

function isLocationSegment(seg: string): boolean {
  const s = seg.trim()
  if (/^(?:remote|hybrid|on[\s-]?site|anywhere)(?:\s*\([^)]*\))?$/i.test(s)) return true
  if (/^[A-Z][\w .\-']*,\s*[A-Z][A-Za-z .\-']*$/.test(s)) return true
  return false
}

function isCompanySegment(seg: string): boolean {
  const s = seg.trim()
  if (!s || s.length > 60 || s.length < 2) return false
  if (/^[0-9A-Za-z.+\-]+@[0-9A-Za-z.\-]+\.[a-z]{2,}$/i.test(s)) return false
  if (/^(?:https?:\/\/|www\.)/i.test(s) || /linkedin\.com|github\.com/i.test(s)) return false
  if (/^\d{4}/.test(s) || isDateOnlyLine(s)) return false
  if (isLocationSegment(s)) return false
  if (/\b(?:present|current|now)\b/i.test(s) && !/\d{4}/.test(s)) return false
  return s.split(/\s+/).some((w) => /^[A-Z]/.test(w))
}

interface EntryFields {
  position: string
  company: string
  location: string
}

function classifySegments(segments: string[]): EntryFields {
  let position = ""
  let company = ""
  let location = ""

  for (const seg of segments) {
    const s = seg.trim()
    if (!s) continue
    if (isDateOnlyLine(s)) continue
    if (isLocationSegment(s)) {
      if (!location) location = s
      continue
    }
    if (!position && isRoleLine(s)) {
      position = s
      continue
    }
    if (!company && isCompanySegment(s)) {
      company = s
      continue
    }
    if (!position && new RegExp(`(?:^|\\s)(?:${ROLE_KEYWORDS})(?:$|\\s)`, "i").test(s)) {
      position = s
    }
  }

  return { position, company, location }
}

function classifyText(header: string): EntryFields {
  const range = extractDateRange(header)
  const cleaned = (range ? header.replace(range.matched, " ") : header)
    .replace(/\b(?:present|current|now)\b.*$/i, "")
    .replace(/\s*\b\d{1,2}\s*[/.-]\s*\d{4}\b.*$/i, "")
    .replace(/\s*\b\d{4}\b.*$/i, "")
    .trim()

  const atMatch = cleaned.match(/^(.*?)\s+(?:at|@|as)\s+(.*)$/i)
  if (atMatch) {
    return {
      position: atMatch[1].trim(),
      company: atMatch[2].trim().replace(/[,|].*$/, "").trim(),
      location: "",
    }
  }

  const segments = cleaned.split(/,/).map((s) => s.trim().replace(/\s{2,}/g, " ")).filter(Boolean)
  if (segments.length > 1) return classifySegments(segments)

  if (isRoleLine(cleaned)) return { position: cleaned, company: "", location: "" }
  if (cleaned.length > 0 && isCompanySegment(cleaned)) return { position: "", company: cleaned, location: "" }
  return { position: "", company: "", location: "" }
}

function parseEntryFields(header: string): EntryFields {
  const segments = header.split("|").map((s) => s.trim()).filter(Boolean)
  if (segments.length > 1) return classifySegments(segments)
  return classifyText(header)
}

// ─── Main Parser ────────────────────────────────────────────────────────────

export function parseResume(rawText: string, fileName?: string): ResumeData {
  const normalizedText = normalizeText(rawText)
  const lines = normalizedText.split("\n")
  const sections = extractSections(lines)

  const summary = getSectionText(sections, ["summary"])
  const personalInfo = extractPersonalInfo(normalizedText, lines, summary)
  const education = extractEducation(sections)
  const experience = extractExperience(sections)
  const internships = extractInternships(sections, normalizedText)
  const explicitSkills = extractSkills(sections)
  const inferredSkills = extractInferredSkills(sections, explicitSkills)
  const projects = extractProjects(sections)
  const certifications = extractCertifications(sections)
  const achievements = extractAchievements(sections)
  const awards = extractAwards(sections)
  const volunteer = extractVolunteer(sections)
  const leadership = extractLeadership(sections)
  const languages = extractLanguages(sections, normalizedText)
  const publications = extractPublications(sections)

  return {
    id: generateId(),
    fileName: fileName ?? "resume.txt",
    rawText,
    personalInfo,
    education,
    experience,
    skills: explicitSkills,
    inferredSkills,
    projects,
    certifications,
    achievements,
    languages,
    publications,
    objective: getSectionText(sections, ["objective"]),
    internships,
    volunteer,
    leadership,
    awards,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }
}

// ─── Helpers ────────────────────────────────────────────────────────────────

function normalizeText(text: string): string {
  return text
    .replace(/\r\n/g, "\n")
    .replace(/ {4,}/g, "\t")
    .replace(/\t{2,}/g, "\t")
    .replace(/ {2,}/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim()
}

function expandLine(line: string): string[] {
  if (!line.includes("\t")) return [line]
  return line.split("\t").map((s) => s.trim()).filter(Boolean)
}

function getSectionText(sections: Record<string, string[]>, keys: string[]): string {
  return keys
    .flatMap((k) => sections[k] ?? [])
    .filter((l) => l.trim().length > 0)
    .join(" ")
    .slice(0, 500)
}

function mergeSectionLines(sections: Record<string, string[]>, keys: string[]): string[] {
  const out: string[] = []
  for (const k of keys) out.push(...(sections[k] ?? []))
  return out
}

function extractSections(lines: string[]): Record<string, string[]> {
  const sections: Record<string, string[]> = { header: [] }
  let current = "header"
  let columnKeys: string[] | null = null

  for (const line of lines) {
    const trimmed = line.trim()
    if (!trimmed) {
      sections[current].push("")
      continue
    }

    const lineKey = canonicalSectionKey(trimmed)
    if (lineKey && !trimmed.includes("\t")) {
      if (columnKeys) columnKeys = null
      current = lineKey
      if (!sections[current]) sections[current] = []
      continue
    }

    const tabParts = trimmed.split("\t").map((s) => s.trim())
    const segments = tabParts.filter(Boolean)

    if (segments.length >= 2) {
      const segKeys = segments.map((s) => canonicalSectionKey(s))
      const known = segKeys.filter((k): k is string => k !== null)
      if (known.length === segments.length && new Set(known).size >= 2) {
        columnKeys = known.slice()
        const keys = columnKeys
        for (const k of keys) {
          if (!sections[k]) sections[k] = []
        }
        current = keys[keys.length - 1]
        continue
      }
      const firstKey = canonicalSectionKey(segments[0])
      if (firstKey && !columnKeys) {
        current = firstKey
        if (!sections[current]) sections[current] = []
        for (const seg of segments.slice(1)) {
          sections[current].push(seg)
        }
        continue
      }
      if (columnKeys) {
        for (let i = 0; i < tabParts.length; i++) {
          const seg = tabParts[i]
          if (!seg) continue
          const key = columnKeys[Math.min(i, columnKeys.length - 1)]
          if (!sections[key]) sections[key] = []
          sections[key].push(seg)
        }
        continue
      }
      for (const seg of segments) {
        if (!sections[current]) sections[current] = []
        sections[current].push(seg)
      }
      continue
    }

    if (segments.length === 1) {
      const seg = segments[0]
      const segKey = canonicalSectionKey(seg)
      if (segKey && !columnKeys) {
        current = segKey
        if (!sections[current]) sections[current] = []
        continue
      }
      if (columnKeys) {
        const key = columnKeys[columnKeys.length - 1]
        if (!sections[key]) sections[key] = []
        sections[key].push(seg)
        continue
      }
      if (!sections[current]) sections[current] = []
      sections[current].push(seg)
      continue
    }

    sections[current].push("")
  }

  return sections
}

// ─── Personal Info Extraction ───────────────────────────────────────────────

function extractPersonalInfo(text: string, lines: string[], summary: string): PersonalInfo {
  const emails = [...new Set(text.match(EMAIL_REGEX) ?? [])]

  const phones: string[] = []
  for (const p of text.match(PHONE_REGEX) ?? []) {
    if (!phones.some((x) => x.replace(/\D/g, "") === p.replace(/\D/g, ""))) phones.push(p)
  }
  for (const b of text.match(/\b\d{10}\b/g) ?? []) {
    if (!phones.some((p) => p.replace(/\D/g, "").endsWith(b))) phones.push(b)
  }

  return {
    name: extractName(lines),
    email: emails[0] ?? "",
    phone: phones[0] ?? "",
    linkedin: extractLinkedIn(text),
    github: extractGitHub(text),
    portfolio: extractPortfolio(text),
    location: extractLocation(text),
    summary,
  }
}

function cleanUrl(url: string): string {
  const cleaned = url.replace(/[.,;:)\]}]+$/, "")
  if (!/^https?:\/\//i.test(cleaned)) return "https://" + cleaned
  return cleaned
}

function extractLinkedIn(text: string): string {
  const m = text.match(/(?:https?:\/\/)?(?:www\.)?linkedin\.com\/in\/[a-zA-Z0-9\-_%]+/i)
  return m ? cleanUrl(m[0]) : ""
}

function extractGitHub(text: string): string {
  const m = text.match(/(?:https?:\/\/)?(?:www\.)?github\.com\/[a-zA-Z0-9\-_.]+/i)
  return m ? cleanUrl(m[0]) : ""
}

function extractPortfolio(text: string): string {
  const labeled = text.match(
    /(?:portfolio|website|personal site|personal website|blog)[:\s]*(https?:\/\/[^\s,]+)/i
  )
  if (labeled) return cleanUrl(labeled[1])
  const urls = text.match(URL_REGEX) ?? []
  const nonSocial = urls.filter(
    (u) => !u.includes("linkedin.com") && !u.includes("github.com") && !u.includes("mailto:")
  )
  return nonSocial.length > 0 ? cleanUrl(nonSocial[0]) : ""
}

function extractName(lines: string[]): string {
  const nonEmpty = lines.filter((l) => l.trim().length > 0)
  if (nonEmpty.length === 0) return ""

  for (let i = 0; i < Math.min(nonEmpty.length, 3); i++) {
    const candidate = nonEmpty[i].trim()
    if (candidate.includes("@") || candidate.includes("http") || /\d{3}/.test(candidate)) continue
    if (canonicalSectionKey(candidate)) continue
    if (isDateOnlyLine(candidate)) continue

    const words = candidate.split(/\s+/)
    if (
      words.length >= 2 &&
      words.length <= 5 &&
      words.every((w) => /^[A-Za-z.'\u00C0-\u017F-]+$/.test(w))
    ) {
      return candidate
    }

    const first = candidate.split(/[|•·]/)[0].trim()
    if (first && first !== candidate) {
      const firstWords = first.split(/\s+/)
      if (
        firstWords.length >= 2 &&
        firstWords.every((w) => /^[A-Za-z.'\u00C0-\u017F-]+$/.test(w))
      ) {
        return first
      }
    }
  }
  return ""
}

function extractLocation(text: string): string {
  const patterns = [
    /(?:location|address|city|based in)[:\s]*([^\n,]+(?:,\s*[^\n]+)?)/i,
    /([A-Z][a-zA-Z.' ]+(?:\s[A-Z][a-zA-Z.' ]+)?,\s*[A-Z]{2}(?:\s+\d{5})?)/,
    /([A-Z][a-zA-Z.' ]+(?:\s[A-Z][a-zA-Z.' ]+)?,\s*[A-Z][a-zA-Z.' ]+(?:\s[A-Z][a-zA-Z.' ]+)?)/,
  ]
  for (const pattern of patterns) {
    const match = text.match(pattern)
    if (match) return (match[1] ?? match[0]).trim()
  }
  return ""
}

// ─── Education Extraction ───────────────────────────────────────────────────

function extractEducation(sections: Record<string, string[]>): Education[] {
  const eduLines = mergeSectionLines(sections, ["education"])
  if (eduLines.length === 0) return []

  const educations: Education[] = []
  const entries = splitIntoEntries(eduLines)

  for (const entry of entries) {
    const text = entry.join(" ")
    const degree = extractDegree(text)
    const field = extractField(text)
    const institution = extractInstitution(text)
    const dateInfo = extractDateRange(text)
    const gpa = extractGPA(text)
    const highlights = entry.filter(isBullet).map(stripBullet)

    if (institution || degree) {
      educations.push({
        institution,
        degree,
        field,
        startDate: dateInfo?.start ?? "",
        endDate: dateInfo?.end ?? "",
        gpa,
        highlights,
      })
    }
  }

  return educations
}

function extractDegree(text: string): string {
  for (const pattern of DEGREE_PATTERNS) {
    const match = text.match(pattern)
    if (match) return match[0]
  }
  return ""
}

function extractField(text: string): string {
  const lower = text.toLowerCase()
  for (const field of FIELD_PATTERNS) {
    const idx = lower.indexOf(field)
    if (idx >= 0) return text.slice(idx, idx + field.length)
  }
  return ""
}

function extractInstitution(text: string): string {
  const cleanInst = (inst: string) =>
    inst
      .replace(/\s*\|.*$/, "")
      .replace(/\s*(?:-|–|—|to|until|through|till)?\s*\d{4}(?:\s*[-–—]\s*\d{4})?\s*$/i, "")
      .replace(/[,;\s]+$/, "")
      .trim()

  const kw = text.match(/(University|Institute|College|School|Academy|Polytechnic|Conservatory)/i)
  if (kw?.index !== undefined) {
    const idx = kw.index
    const after = text.slice(idx + kw[0].length).match(/^[^,\d|]+/)
    let name = kw[0] + (after?.[0]?.trim() ? " " + after[0].trim() : "")
    const before = text.slice(0, idx).split(/\s+/).filter(Boolean)
    const lead: string[] = []
    for (let i = before.length - 1; i >= 0 && lead.length < 2; i--) {
      const w = before[i]
      if (!/^[A-Za-z][A-Za-z'.\-&]*$/.test(w)) continue
      if (/^(?:in|of|the|and|for|with|a|an|from|at|to)$/i.test(w)) break
      if (
        /^(?:bachelor|master|doctor|ph\.?d|b\.?s|b\.?a|m\.?s|m\.?a|associate|engineering|computer|science|sciences|arts|data|business|management|information|studies|degree|school)$/i.test(
          w
        )
      )
        break
      lead.unshift(w)
    }
    if (lead.length > 0) name = lead.join(" ") + " " + name
    const cleanName = cleanInst(name)
    if (cleanName.length > 3 && !/^\d/.test(cleanName)) return cleanName
  }

  const atMatch = text.match(/(?:graduated from|attended|\bfrom\b|\bat\b)\s+([A-Z][^,|]{2,60})/i)
  if (atMatch?.[1]) {
    const inst = cleanInst(atMatch[1])
    if (inst.length > 3 && !/^\d/.test(inst)) return inst
  }

  const locMatch = text.match(/([A-Z][\w\s.'-]{2,60}),\s*[A-Z]{2,}/)
  if (locMatch?.[1]) {
    const inst = cleanInst(locMatch[1])
    if (inst.length > 3 && !/^\d/.test(inst)) return inst
  }

  return ""
}

function extractGPA(text: string): string {
  const gpaMatch = text.match(/(?:gpa|cgpa|grade point)[:\s]*(\d+\.?\d*)\s*(?:\/\s*(\d+\.?\d*))?/i)
  if (gpaMatch) {
    return gpaMatch[2] ? `${gpaMatch[1]}/${gpaMatch[2]}` : gpaMatch[1]
  }
  return ""
}

// ─── Experience Extraction ──────────────────────────────────────────────────

function extractExperience(sections: Record<string, string[]>): Experience[] {
  const expLines = mergeSectionLines(sections, ["experience"])
  if (expLines.length === 0) return []

  const experiences: Experience[] = []
  const entries = splitIntoEntries(expLines)

  for (const entry of entries) {
    const header = entry[0]?.trim() ?? ""
    const rest = entry.slice(1)
    const joined = entry.join(" ")

    const dateInfo = extractDateRange(joined)
    const fields = parseEntryFields(header)

    let position = fields.position
    let company = fields.company
    if (!position) position = extractPosition(joined)
    if (!company) company = extractCompany(joined, position)

    const location = fields.location || extractExpLocation(joined, position, company)
    const isCurrent = !!dateInfo?.current || /present|current|now/i.test(joined)

    const descLines = rest.filter(
      (l) =>
        l.trim().length > 0 &&
        !isBullet(l) &&
        !isDateOnlyLine(l) &&
        !isLocationSegment(l) &&
        l.trim() !== company &&
        !/^[\s\-–—_=]+$/.test(l)
    )
    const description = descLines.join(" ").trim()
    const highlights = rest.filter(isBullet).map(stripBullet)

    if (position || dateInfo || description || highlights.length > 0) {
      experiences.push({
        company: company || "",
        position: position || "",
        location,
        startDate: dateInfo?.start ?? "",
        endDate: isCurrent ? "Present" : (dateInfo?.end ?? ""),
        current: isCurrent,
        description,
        highlights,
      })
    }
  }

  return experiences
}

function extractPosition(text: string): string {
  const lower = text.toLowerCase()
  let best = ""
  for (const pos of POSITIONS) {
    if (lower.includes(pos.toLowerCase()) && pos.length > best.length) best = pos
  }
  if (best) return best

  const contextMatch = text.match(/\b(?:as|position|role)\b[:\s]*([^\n,|]+)/i)
  if (contextMatch?.[1]) return contextMatch[1].trim().slice(0, 60)

  const roleMatch = text.match(
    /^([A-Z][a-z]+(?:\s+[A-Z][a-z]+)*\s+(?:Engineer|Developer|Manager|Analyst|Designer|Lead|Director|Architect|Scientist|Consultant|Specialist|Coordinator|Associate|Intern|Administrator|Head|Officer|Researcher))/
  )
  if (roleMatch?.[1]) return roleMatch[1].trim().slice(0, 60)

  return ""
}

function extractCompany(text: string, position: string): string {
  let t = text
  if (position) t = t.split(position).join(" ")

  const patterns = [
    /(?:\bat\b|@|\bcompany\b|\borg(?:anization)?\b)[:\s]*([^\n,|]+)/i,
    /([A-Z][\w\s&'.]+(?:Inc|LLC|Corp|Co|Ltd|GmbH|SA|AG|Pte|Technologies|Solutions|Labs|Studio|Group|Partners|Associates|Systems|Services|Industries)\.?)/,
  ]
  for (const pattern of patterns) {
    const match = t.match(pattern)
    if (match?.[1]) {
      const company = match[1].trim()
      if (company.length > 1 && company !== position && !company.match(/^\d/)) return company
    }
  }
  return ""
}

function extractExpLocation(text: string, position: string, company: string): string {
  let cleaned = text
  if (position) cleaned = cleaned.split(position).join(" ")
  if (company) cleaned = cleaned.split(company).join(" ")
  cleaned = cleaned.replace(/\b(?:present|current|now)\b/gi, "")

  const dateFree = cleaned.replace(
    /\b(?:(?:jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*\s*\d{4}|\d{1,2}\s*[/.-]\s*\d{4}|\d{4})(?!\d)/gi,
    ""
  )

  const locationMatch = dateFree.match(
    /(?:located in|based in|\blocation\b)[:\s]*([^\n,|]+)|([A-Z][a-zA-Z.' ]+,\s*[A-Z]{2,})/
  )
  return locationMatch?.[1]?.trim() ?? locationMatch?.[2]?.trim() ?? ""
}

// ─── Skills Extraction ──────────────────────────────────────────────────────

function extractSkills(sections: Record<string, string[]>): SkillCategory[] {
  const skillLines = mergeSectionLines(sections, ["skills"])
  if (skillLines.length === 0) return []

  const cleanedLines = skillLines.map((l) =>
    l.replace(/^\s*[A-Za-z][A-Za-z &/.-]*:\s*/, "")
  )
  const sectionText = cleanedLines.join(" ")

  const categories: SkillCategory[] = []
  const foundNames = new Set<string>()

  for (const [category, db] of Object.entries(TECHNICAL_SKILLS_DB)) {
    const found: SkillItem[] = []
    for (const skill of db) {
      const regex = new RegExp(`\\b${escapeRegex(skill)}\\b`, "i")
      if (regex.test(sectionText)) {
        found.push({ name: skill, level: inferSkillLevel(sectionText, skill) })
        foundNames.add(skill.toLowerCase())
      }
    }
    if (found.length > 0) {
      categories.push({ category, skills: found })
    }
  }

  const rawTokens = new Set<string>()
  for (const line of cleanedLines) {
    let remaining = line
    for (const name of foundNames) {
      remaining = remaining.replace(new RegExp(`\\b${escapeRegex(name)}\\b`, "gi"), " ")
    }
    if (remaining.trim().length === 0) continue
    const tokens = /[,;|/•\-*·]/.test(remaining)
      ? remaining.split(/[,;|/•\-*·\n]+/)
      : remaining.split(/\s+/)
    for (const t of tokens) {
      const clean = t.trim().replace(/^[•\-*·]+/, "")
      if (
        clean.length > 1 &&
        clean.length < 40 &&
        !/^\d/.test(clean) &&
        !/^(?:and|with|the|using|of|in|at|on)$/i.test(clean)
      ) {
        rawTokens.add(clean)
      }
    }
  }

  if (rawTokens.size > 0) {
    categories.push({
      category: "Additional Skills",
      skills: [...rawTokens].map((name) => ({ name, level: "intermediate" as const })),
    })
  }

  const allSectionsText = SECTION_KEYS.flatMap((k) => sections[k] ?? []).join(" ")
  const softFound: SkillItem[] = []
  for (const skill of SOFT_SKILLS) {
    if (
      allSectionsText.toLowerCase().includes(skill.toLowerCase()) &&
      !foundNames.has(skill.toLowerCase())
    ) {
      softFound.push({ name: skill, level: "intermediate" })
    }
  }
  if (softFound.length > 0) {
    categories.push({ category: "Soft Skills", skills: softFound })
  }

  return categories
}

function extractInferredSkills(
  sections: Record<string, string[]>,
  explicit: SkillCategory[]
): string[] {
  const explicitNames = new Set(explicit.flatMap((c) => c.skills.map((s) => s.name.toLowerCase())))

  const otherKeys = ["header", ...SECTION_KEYS.filter((k) => k !== "skills")]
  const otherText = mergeSectionLines(sections, otherKeys).join(" ")
  if (otherText.trim().length === 0) return []

  const inferred = new Set<string>()
  for (const db of Object.values(TECHNICAL_SKILLS_DB)) {
    for (const skill of db) {
      const regex = new RegExp(`\\b${escapeRegex(skill)}\\b`, "i")
      if (regex.test(otherText) && !explicitNames.has(skill.toLowerCase())) {
        inferred.add(skill)
      }
    }
  }

  return [...inferred]
}

function inferSkillLevel(text: string, skill: string): SkillItem["level"] {
  const skillEsc = escapeRegex(skill)
  const expertPatterns = [
    new RegExp(`expert.{0,40}${skillEsc}`, "i"),
    new RegExp(`${skillEsc}.{0,40}expert`, "i"),
    new RegExp(`advanced.{0,40}${skillEsc}`, "i"),
    new RegExp(`${skillEsc}.{0,40}advanced`, "i"),
    new RegExp(`proficient.{0,40}${skillEsc}`, "i"),
  ]
  const beginnerPatterns = [
    new RegExp(`beginner.{0,40}${skillEsc}`, "i"),
    new RegExp(`familiar.{0,40}${skillEsc}`, "i"),
    new RegExp(`basic.{0,40}${skillEsc}`, "i"),
  ]

  for (const p of expertPatterns) if (p.test(text)) return "expert"
  for (const p of beginnerPatterns) if (p.test(text)) return "beginner"
  return "intermediate"
}

// ─── Projects Extraction ────────────────────────────────────────────────────

function extractProjects(sections: Record<string, string[]>): Project[] {
  const projectLines = mergeSectionLines(sections, ["projects"])
  if (projectLines.length === 0) return []

  const projects: Project[] = []
  const entries = splitIntoEntries(projectLines)

  for (const entry of entries) {
    const text = entry.join(" ")
    const name = (entry[0] ? stripBullet(entry[0]) : "").split("|")[0].trim() ?? ""
    const techMatch = text.match(/(?:technolog(?:y|ies)|tech stack|built with|using|tools?)[:\s]*([^\n|]+)/i)
    const technologies = techMatch
      ? techMatch[1].split(/[,;|&]/).map((t) => t.trim()).filter(Boolean)
      : []
    const urlMatch = text.match(URL_REGEX)
    const url = urlMatch?.[0].replace(/[.,;)\]}]+$/, "") ?? undefined
    const githubMatch = text.match(/github\.com\/[^\s,|]+/i)
    const github = githubMatch?.[0]
      ? "https://" + githubMatch[0].replace(/^https?:\/\//, "").replace(/[.,;)\]}]+$/, "")
      : undefined

    const descStart = entry.findIndex(
      (l) =>
        !isBullet(l) &&
        !isDateOnlyLine(l) &&
        l !== entry[0] &&
        (l.includes("description") || l.includes("about") || l.length > 30)
    )
    const highlights = entry.filter(isBullet).map(stripBullet)
    const description =
      (descStart >= 0
        ? stripBullet(entry[descStart]).trim()
        : entry.slice(1).filter((l) => !isBullet(l)).join(" ").trim()) ||
      highlights.join(" ").trim()

    if (name && name.length < 100) {
      projects.push({
        name: name.slice(0, 80),
        description: description.slice(0, 300),
        technologies,
        url,
        github,
        highlights,
      })
    }
  }

  return projects
}

// ─── Certifications Extraction ──────────────────────────────────────────────

function extractCertifications(sections: Record<string, string[]>): Certification[] {
  const certLines = mergeSectionLines(sections, ["certifications"])
  if (certLines.length === 0) return []

  const certs: Certification[] = []
  const entries = splitIntoEntries(certLines)

  for (const entry of entries) {
    const text = entry.join(" ")
    const name = (entry[0] ? stripBullet(entry[0]) : "").split("|")[0].trim() ?? ""
    const issuerPatterns = [
      /(?:issued by|\bby\b|\bfrom\b|\bissuer\b)[:\s]*([^\n,|]+)/i,
      /(AWS|Google|Microsoft|Meta|Oracle|IBM|Cisco|CompTIA|Coursera|Udemy|edX|Pluralsight|LinkedIn Learning|Scrum Alliance|PMI)/i,
    ]
    let issuer = ""
    for (const pattern of issuerPatterns) {
      const match = text.match(pattern)
      if (match?.[1] ?? match?.[0]) {
        issuer = (match[1] ?? match[0] ?? "").trim()
        break
      }
    }

    const dateInfo = extractDateRange(text)
    const urlMatch = text.match(URL_REGEX)
    const expiryMatch = text.match(/(?:expires?|valid until|expiry)[:\s]*([^\n,|]+)/i)

    if (name && name.length < 120) {
      certs.push({
        name,
        issuer,
        date: dateInfo?.start ?? "",
        url: urlMatch?.[0],
        expiryDate: expiryMatch?.[1]?.trim(),
      })
    }
  }

  return certs
}

// ─── Achievements Extraction ────────────────────────────────────────────────

function extractAchievements(sections: Record<string, string[]>): string[] {
  const lines = mergeSectionLines(sections, ["achievements", "awards"])
  return collectLines(lines)
}

function extractAwards(sections: Record<string, string[]>): string[] {
  const lines = mergeSectionLines(sections, ["awards"])
  return collectLines(lines)
}

function collectLines(lines: string[]): string[] {
  return lines
    .filter((l) => l.trim().length > 5 && !/^[\s\-–—_=]+$/.test(l))
    .map((l) => (isBullet(l) ? stripBullet(l) : l.trim()))
    .filter(Boolean)
}

// ─── Internships Extraction ─────────────────────────────────────────────────

function extractInternships(
  sections: Record<string, string[]>,
  text: string
): Experience[] {
  const internLines = mergeSectionLines(sections, ["internships"])
  const entries: Experience[] = []

  if (internLines.length > 0) {
    const blocks = splitIntoEntries(internLines)
    for (const block of blocks) {
      const header = block[0]?.trim() ?? ""
      const joined = block.join(" ")
      const dateInfo = extractDateRange(joined)
      const fields = parseEntryFields(header)
      const position = fields.position || extractPosition(joined) || "Intern"
      const company = fields.company || extractCompany(joined, position)
      const isCurrent = !!dateInfo?.current || /present|current|now/i.test(joined)
      const highlights = block.filter(isBullet).map(stripBullet)
      const description = block
        .filter((l) => !isBullet(l) && !isDateOnlyLine(l) && l.trim() !== header)
        .join(" ")
        .trim()
        .slice(0, 300)

      if (company || position) {
        entries.push({
          company,
          position,
          location: fields.location,
          startDate: dateInfo?.start ?? "",
          endDate: isCurrent ? "Present" : (dateInfo?.end ?? ""),
          current: isCurrent,
          description,
          highlights,
        })
      }
    }
  }

  if (entries.length === 0 && /\bintern\b|\binternship\b|\binterned\b/i.test(text)) {
    const matched = (text.match(/(?:^|\n)([^\n]*\b(?:intern|internship|interned)\b[^\n]*)/gi) ?? [])
      .slice(0, 6)
    for (const line of matched) {
      const clean = line.replace(/^[\s•\-*·]+/, "").trim()
      if (clean.length > 5) {
        entries.push({
          company: "",
          position: "Intern",
          location: "",
          startDate: "",
          endDate: "",
          current: false,
          description: clean.slice(0, 300),
          highlights: [],
        })
      }
    }
  }

  return entries
}

// ─── Volunteer / Leadership / Languages / Publications ──────────────────────

function extractVolunteer(sections: Record<string, string[]>): string[] {
  const lines = mergeSectionLines(sections, ["volunteer"])
  return collectLines(lines)
}

function extractLeadership(sections: Record<string, string[]>): string[] {
  const lines = mergeSectionLines(sections, ["leadership"])
  return collectLines(lines)
}

function extractLanguages(sections: Record<string, string[]>, text: string): string[] {
  const langLines = sections["languages"] ?? []

  if (langLines.length > 0) {
    return langLines
      .join(" ")
      .split(/[,;|•\-*·]/)
      .map((l) => l.trim())
      .filter((l) => l.length > 1 && l.length < 40 && !/^\d/.test(l))
  }

  const knownLanguages = [
    "English", "Spanish", "French", "German", "Mandarin", "Chinese", "Japanese",
    "Korean", "Portuguese", "Italian", "Russian", "Arabic", "Hindi", "Bengali",
    "Telugu", "Marathi", "Tamil", "Urdu", "Gujarati", "Kannada", "Malayalam",
    "Punjabi", "Thai", "Vietnamese", "Indonesian", "Dutch", "Swedish", "Polish",
    "Turkish", "Greek", "Hebrew", "Czech", "Romanian", "Hungarian", "Finnish",
    "Norwegian", "Danish", "Swahili", "Tagalog",
  ]

  const found: string[] = []
  const lower = text.toLowerCase()
  for (const lang of knownLanguages) {
    if (lower.includes(lang.toLowerCase())) found.push(lang)
  }
  return found
}

function extractPublications(sections: Record<string, string[]>): string[] {
  const lines = mergeSectionLines(sections, ["publications"])
  return collectLines(lines)
}

// ─── Entry Splitting ────────────────────────────────────────────────────────

function currentEntryHasDate(entry: string[]): boolean {
  return entry.some((l) => extractDateRange(l) !== null)
}

function isEntryHeaderLine(line: string): boolean {
  if (isBullet(line)) return false
  const trimmed = line.trim()
  if (trimmed.length > 90) return false

  if (trimmed.includes("|")) {
    return !isDateOnlyLine(trimmed)
  }

  const range = extractDateRange(trimmed)
  if (range && range.end) {
    return !isDateOnlyLine(trimmed)
  }

  return isRoleLine(trimmed)
}

function splitIntoEntries(lines: string[]): string[][] {
  const entries: string[][] = []
  let current: string[] = []

  const flush = () => {
    if (current.length > 0) {
      entries.push(current)
      current = []
    }
  }

  for (const raw of lines) {
    const line = raw.trim()
    if (!line) {
      flush()
      continue
    }
    if (isBullet(line)) {
      current.push(line)
      continue
    }
    if (isEntryHeaderLine(line)) {
      if (isDateOnlyLine(line)) {
        if (current.length > 0 && currentEntryHasDate(current)) flush()
        current.push(line)
      } else {
        flush()
        current = [line]
      }
      continue
    }
    current.push(line)
  }

  flush()
  return entries
}

// ─── Position Database ──────────────────────────────────────────────────────

const POSITIONS = [
  "Software Engineer", "Software Developer", "Full Stack Developer",
  "Frontend Developer", "Backend Developer", "DevOps Engineer",
  "Data Scientist", "Data Analyst", "Data Engineer",
  "Machine Learning Engineer", "AI Engineer", "ML Engineer",
  "Cloud Engineer", "System Administrator", "Database Administrator",
  "Product Manager", "Project Manager", "Scrum Master",
  "QA Engineer", "Test Engineer", "Automation Engineer",
  "Solutions Architect", "Technical Lead", "Engineering Manager",
  "CTO", "CEO", "COO", "VP of Engineering", "Director",
  "Senior Engineer", "Junior Engineer", "Lead Engineer",
  "Intern", "Associate", "Analyst", "Consultant",
]
