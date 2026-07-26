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
const PHONE_REGEX = /(?:\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/g
const LINKEDIN_REGEX = /(?:linkedin\.com\/in\/|linkedin\.com\/profile\/view\?id=)([a-zA-Z0-9\-_%]+)/gi
const GITHUB_REGEX = /github\.com\/([a-zA-Z0-9\-_.]+)/gi
const PORTFOLIO_REGEX = /(?:portfolio|website|personal site|blog)[:\s]*(https?:\/\/[^\s,]+)/gi
const URL_REGEX = /https?:\/\/[^\s]+/g

// ─── Section Detection ──────────────────────────────────────────────────────

const SECTION_HEADERS = [
  "education",
  "experience",
  "work experience",
  "employment",
  "work history",
  "skills",
  "technical skills",
  "core competencies",
  "technologies",
  "projects",
  "key projects",
  "notable projects",
  "certifications",
  "certificates",
  "licenses",
  "achievements",
  "accomplishments",
  "awards",
  "honors",
  "languages",
  "publications",
  "papers",
  "research",
  "summary",
  "objective",
  "profile",
  "about",
  "contact",
  "references",
]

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
  "Mobile": [
    "React Native", "Flutter", "Swift", "Kotlin", "Xamarin", "Ionic",
    "Expo", "Android SDK", "iOS SDK", "SwiftUI", "Jetpack Compose",
  ],
  "Other": [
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

// ─── Date Patterns ──────────────────────────────────────────────────────────

const DATE_REGEX =
  /(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:tember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\s*\d{4}/gi
const DATE_RANGE_REGEX =
  /(?:(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:tember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\s*\d{4})\s*[-–—to]+\s*(?:(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:tember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\s*\d{4}|present|current|now)/gi
const YEAR_ONLY_RANGE = /(\d{4})\s*[-–—to]+\s*(\d{4}|present|current|now)/gi

// ─── Main Parser ────────────────────────────────────────────────────────────

export function parseResume(rawText: string, fileName?: string): ResumeData {
  const normalizedText = normalizeText(rawText)
  const lines = normalizedText.split("\n")
  const sections = extractSections(normalizedText, lines)

  const personalInfo = extractPersonalInfo(normalizedText, lines)
  const education = extractEducation(sections)
  const experience = extractExperience(sections)
  const skills = extractSkills(normalizedText, sections)
  const projects = extractProjects(sections)
  const certifications = extractCertifications(sections)
  const achievements = extractAchievements(sections)
  const languages = extractLanguages(sections, normalizedText)
  const publications = extractPublications(sections)

  return {
    id: generateId(),
    fileName: fileName ?? "resume.txt",
    rawText,
    personalInfo,
    education,
    experience,
    skills,
    projects,
    certifications,
    achievements,
    languages,
    publications,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }
}

// ─── Helpers ────────────────────────────────────────────────────────────────

function normalizeText(text: string): string {
  return text
    .replace(/\r\n/g, "\n")
    .replace(/\t/g, "  ")
    .replace(/[^\S\n]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim()
}

function extractSections(text: string, lines: string[]): Record<string, string[]> {
  const sections: Record<string, string[]> = {}
  let currentSection = "__header__"
  sections[currentSection] = []

  for (const line of lines) {
    const trimmed = line.trim()
    if (!trimmed) {
      if (!sections[currentSection]) sections[currentSection] = []
      sections[currentSection].push("")
      continue
    }

    const lower = trimmed.toLowerCase().replace(/[:*#\-_\s]+$/, "").trim()
    const matchedHeader = SECTION_HEADERS.find((h) => {
      const clean = h.toLowerCase()
      return (
        lower === clean ||
        lower === clean + ":" ||
        lower.replace(/[:]/g, "") === clean ||
        (trimmed.length < 40 && lower.replace(/[:*\-_\s]+/g, "") === clean.replace(/\s/g, ""))
      )
    })

    if (matchedHeader && trimmed.length < 50) {
      currentSection = matchedHeader.toLowerCase()
      if (!sections[currentSection]) sections[currentSection] = []
    } else {
      if (!sections[currentSection]) sections[currentSection] = []
      sections[currentSection].push(trimmed)
    }
  }

  return sections
}

// ─── Personal Info Extraction ───────────────────────────────────────────────

function extractPersonalInfo(text: string, lines: string[]): PersonalInfo {
  const emails = text.match(EMAIL_REGEX) ?? []
  const phones = text.match(PHONE_REGEX) ?? []

  let linkedin = ""
  const linkedinMatch = text.match(LINKEDIN_REGEX)
  if (linkedinMatch) {
    linkedin = linkedinMatch[0]
    if (!linkedin.startsWith("http")) linkedin = "https://" + linkedin
  }

  let github = ""
  const githubMatch = text.match(GITHUB_REGEX)
  if (githubMatch) {
    github = githubMatch[0]
    if (!github.startsWith("http")) github = "https://" + github
  }

  let portfolio = ""
  const portfolioMatch = text.match(PORTFOLIO_REGEX)
  if (portfolioMatch) {
    portfolio = portfolioMatch[1]
  } else {
    const urls = text.match(URL_REGEX) ?? []
    const nonSocial = urls.filter(
      (u) =>
        !u.includes("linkedin.com") &&
        !u.includes("github.com") &&
        !u.includes("mailto:")
    )
    if (nonSocial.length > 0) portfolio = nonSocial[0]
  }

  const name = extractName(lines)
  const location = extractLocation(text)
  const summary = extractSummary(text)

  return {
    name,
    email: emails[0] ?? "",
    phone: phones[0] ?? "",
    linkedin,
    github,
    portfolio,
    location,
    summary,
  }
}

function extractName(lines: string[]): string {
  const nonEmpty = lines.filter((l) => l.trim().length > 0)
  if (nonEmpty.length === 0) return ""

  const firstLine = nonEmpty[0].trim()

  if (firstLine.includes("@") || firstLine.match(/\d{3}/) || firstLine.includes("http")) {
    return nonEmpty.length > 1 ? nonEmpty[1].trim() : ""
  }

  const words = firstLine.split(/\s+/)
  if (words.length >= 2 && words.length <= 5) {
    const allAlpha = words.every((w) => /^[A-Za-z.'\-]+$/.test(w))
    if (allAlpha) return firstLine
  }

  return firstLine.split(/[|•\-–]/)[0].trim()
}

function extractLocation(text: string): string {
  const locationPatterns = [
    /(?:location|address|city|based in)[:\s]*([^\n,]+(?:,\s*[^\n]+)?)/i,
    /([A-Z][a-z]+(?:\s[A-Z][a-z]+)?,\s*[A-Z]{2}(?:\s+\d{5})?)/,
    /([A-Z][a-z]+(?:\s[A-Z][a-z]+)?,\s*[A-Z][a-z]+(?:\s[A-Z][a-z]+)?)/,
  ]

  for (const pattern of locationPatterns) {
    const match = text.match(pattern)
    if (match) return match[1]?.trim() ?? match[0].trim()
  }
  return ""
}

function extractSummary(text: string): string {
  const summaryPatterns = [
    /(?:summary|objective|profile|about)[:\s]*\n([\s\S]*?)(?:\n\s*\n|\n(?=(?:education|experience|skills|projects|certifications|work|contact)))/i,
  ]

  for (const pattern of summaryPatterns) {
    const match = text.match(pattern)
    if (match?.[1]) return match[1].trim().slice(0, 500)
  }
  return ""
}

// ─── Education Extraction ───────────────────────────────────────────────────

function extractEducation(sections: Record<string, string[]>): Education[] {
  const eduLines = [
    ...(sections["education"] ?? []),
    ...(sections["academic background"] ?? []),
  ]

  if (eduLines.length === 0) return []

  const educations: Education[] = []
  const entries = splitIntoEntries(eduLines)

  for (const entry of entries) {
    const text = entry.join(" ")
    const degree = extractDegree(text)
    const field = extractField(text)
    const institution = extractInstitution(text)
    const dates = extractDates(text)
    const gpa = extractGPA(text)
    const highlights = entry
      .filter((l) => l.startsWith("•") || l.startsWith("-") || l.startsWith("*") || l.startsWith("·"))
      .map((l) => l.replace(/^[•\-*·]\s*/, "").trim())

    if (institution || degree) {
      educations.push({
        institution,
        degree,
        field,
        startDate: dates[0] ?? "",
        endDate: dates[1] ?? "",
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
    if (lower.includes(field)) {
      const idx = lower.indexOf(field)
      return text.slice(idx, idx + field.length)
    }
  }
  return ""
}

function extractInstitution(text: string): string {
  const patterns = [
    /(?:at|from|university|institute|college|school)[:\s]*([^\n,]+)/i,
    /([A-Z][\w\s]*(?:University|Institute|College|School|Academy)[\w\s]*)/i,
    /([A-Z][\w\s]{3,50}(?:,|\s(?:USA|UK|India|Canada|Germany|France|Australia|Japan)))/,
  ]

  for (const pattern of patterns) {
    const match = text.match(pattern)
    if (match?.[1]) {
      const inst = match[1].trim()
      if (inst.length > 3 && inst.length < 100 && !/^\d/.test(inst)) return inst
    }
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
  const expLines = [
    ...(sections["experience"] ?? []),
    ...(sections["work experience"] ?? []),
    ...(sections["employment"] ?? []),
    ...(sections["work history"] ?? []),
  ]

  if (expLines.length === 0) return []

  const experiences: Experience[] = []
  const entries = splitIntoEntries(expLines)

  for (const entry of entries) {
    const text = entry.join(" ")
    const dates = extractDates(text)
    const dateRangeMatch = text.match(DATE_RANGE_REGEX) || text.match(YEAR_ONLY_RANGE)
    const isCurrent = /present|current|now/i.test(text)

    const position = extractPosition(text)
    const company = extractCompany(text, position)
    const location = extractExpLocation(text, position, company)

    const descLines = entry.filter(
      (l) =>
        !l.includes(position) &&
        !l.includes(company) &&
        l.trim().length > 0 &&
        !l.match(/^\d{4}/)
    )

    const description = descLines
      .filter((l) => !l.startsWith("•") && !l.startsWith("-") && !l.startsWith("*") && !l.startsWith("·"))
      .join(" ")
      .trim()

    const highlights = descLines
      .filter((l) => l.startsWith("•") || l.startsWith("-") || l.startsWith("*") || l.startsWith("·"))
      .map((l) => l.replace(/^[•\-*·]\s*/, "").trim())

    if (position || company) {
      experiences.push({
        company,
        position,
        location,
        startDate: dates[0] ?? "",
        endDate: isCurrent ? "Present" : (dates[1] ?? ""),
        current: isCurrent,
        description: description || `Role at ${company || "unknown company"}`,
        highlights: highlights.length > 0 ? highlights : [description].filter(Boolean),
      })
    }
  }

  return experiences
}

function extractPosition(text: string): string {
  const positions = [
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

  const lower = text.toLowerCase()
  for (const pos of positions) {
    if (lower.includes(pos.toLowerCase())) return pos
  }

  const patterns = [
    /(?:as|position|role)[:\s]*([^\n,]+)/i,
    /^([A-Z][a-z]+(?:\s+[A-Z][a-z]+)*(?:\s+(?:Engineer|Developer|Manager|Analyst|Designer|Lead|Director|Architect|Scientist|Consultant|Specialist|Coordinator|Associate)))/,
  ]

  for (const pattern of patterns) {
    const match = text.match(pattern)
    if (match?.[1]) return match[1].trim().slice(0, 60)
  }

  return ""
}

function extractCompany(text: string, position: string): string {
  const patterns = [
    /(?:at|@|company|org(?:anization)?)[:\s]*([^\n,]+)/i,
    /(?:^|\s)([A-Z][\w\s&'.]+(?:Inc|LLC|Corp|Co|Ltd|GmbH|SA|AG|Pte|Ltd|Technologies|Solutions|Labs|Studio|Group|Partners|Associates))/,
  ]

  for (const pattern of patterns) {
    const match = text.match(pattern)
    if (match?.[1]) {
      const company = match[1].trim()
      if (company.length > 1 && company !== position && !company.match(/^\d/)) return company
    }
  }

  const words = text.split(/\s+/)
  const posIdx = words.findIndex((w) => position.toLowerCase().includes(w.toLowerCase()))
  if (posIdx > 0) {
    const before = words.slice(0, posIdx).join(" ").replace(/[,|]/g, "").trim()
    if (before.length > 1 && before.length < 50) return before
  }

  return ""
}

function extractExpLocation(text: string, position: string, company: string): string {
  let cleaned = text
  if (position) cleaned = cleaned.replace(position, "")
  if (company) cleaned = cleaned.replace(company, "")
  cleaned = cleaned.replace(DATE_RANGE_REGEX, "").replace(DATE_REGEX, "")

  const locationMatch = cleaned.match(
    /(?:in|located in|location)[:\s]*([^\n,]+)|([A-Z][a-z]+(?:\s[A-Z][a-z]+)?,\s*[A-Z]{2})/
  )
  return locationMatch?.[1]?.trim() ?? locationMatch?.[2]?.trim() ?? ""
}

// ─── Skills Extraction ──────────────────────────────────────────────────────

function extractSkills(text: string, sections: Record<string, string[]>): SkillCategory[] {
  const skillLines = [
    ...(sections["skills"] ?? []),
    ...(sections["technical skills"] ?? []),
    ...(sections["core competencies"] ?? []),
    ...(sections["technologies"] ?? []),
  ]

  const allSkillText = skillLines.join(" ") + " " + text

  const categories: SkillCategory[] = []

  for (const [category, db] of Object.entries(TECHNICAL_SKILLS_DB)) {
    const found: SkillItem[] = []
    const lowerText = allSkillText.toLowerCase()

    for (const skill of db) {
      const regex = new RegExp(`\\b${skill.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "i")
      if (regex.test(allSkillText)) {
        const level = inferSkillLevel(lowerText, skill)
        found.push({ name: skill, level })
      }
    }

    if (found.length > 0) {
      categories.push({ category, skills: found })
    }
  }

  const foundSkills = new Set(
    categories.flatMap((c) => c.skills.map((s) => s.name.toLowerCase()))
  )

  const softFound: SkillItem[] = []
  for (const skill of SOFT_SKILLS) {
    if (allSkillText.toLowerCase().includes(skill.toLowerCase()) && !foundSkills.has(skill.toLowerCase())) {
      softFound.push({ name: skill, level: "intermediate" })
    }
  }
  if (softFound.length > 0) {
    categories.push({ category: "Soft Skills", skills: softFound })
  }

  if (skillLines.length > 0 && categories.length === 0) {
    const rawSkills = skillLines
      .join(" ")
      .split(/[,;|•\-*·]/)
      .map((s) => s.trim())
      .filter((s) => s.length > 1 && s.length < 50)

    if (rawSkills.length > 0) {
      categories.push({
        category: "Technical Skills",
        skills: rawSkills.map((s) => ({ name: s, level: "intermediate" as const })),
      })
    }
  }

  return categories
}

function inferSkillLevel(text: string, skill: string): SkillItem["level"] {
  const expertPatterns = [
    new RegExp(`expert.*${skill.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`, "i"),
    new RegExp(`${skill.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}.*expert`, "i"),
    new RegExp(`advanced.*${skill.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`, "i"),
    new RegExp(`${skill.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}.*advanced`, "i"),
    new RegExp(`proficient.*${skill.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`, "i"),
  ]
  const beginnerPatterns = [
    new RegExp(`beginner.*${skill.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`, "i"),
    new RegExp(`familiar.*${skill.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`, "i"),
    new RegExp(`basic.*${skill.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`, "i"),
  ]

  for (const p of expertPatterns) if (p.test(text)) return "expert"
  for (const p of beginnerPatterns) if (p.test(text)) return "beginner"
  return "intermediate"
}

// ─── Projects Extraction ────────────────────────────────────────────────────

function extractProjects(sections: Record<string, string[]>): Project[] {
  const projectLines = [
    ...(sections["projects"] ?? []),
    ...(sections["key projects"] ?? []),
    ...(sections["notable projects"] ?? []),
  ]

  if (projectLines.length === 0) return []

  const projects: Project[] = []
  const entries = splitIntoEntries(projectLines)

  for (const entry of entries) {
    const text = entry.join(" ")
    const name = entry[0]?.replace(/^[•\-*·]\s*/, "").trim() ?? ""
    const techMatch = text.match(/(?:technologies?|tech stack|built with|using|tools?)[:\s]*([^\n]+)/i)
    const technologies = techMatch
      ? techMatch[1].split(/[,;|&]/).map((t) => t.trim()).filter(Boolean)
      : []
    const urlMatch = text.match(URL_REGEX)
    const url = urlMatch?.[0] ?? undefined
    const githubMatch = text.match(/github\.com\/[^\s]+/i)
    const github = githubMatch?.[0] ? "https://" + githubMatch[0].replace(/^https?:\/\//, "") : undefined

    const descStart = entry.findIndex((l) =>
      l.includes("description") || l.includes("about") || (l.length > 30 && !l.startsWith("•") && !l.startsWith("-"))
    )
    const description = descStart >= 0 ? entry[descStart].trim() : entry.slice(1).join(" ").trim()

    const highlights = entry
      .filter((l) => l.startsWith("•") || l.startsWith("-") || l.startsWith("*") || l.startsWith("·"))
      .map((l) => l.replace(/^[•\-*·]\s*/, "").trim())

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
  const certLines = [
    ...(sections["certifications"] ?? []),
    ...(sections["certificates"] ?? []),
    ...(sections["licenses"] ?? []),
  ]

  if (certLines.length === 0) return []

  const certs: Certification[] = []
  const entries = splitIntoEntries(certLines)

  for (const entry of entries) {
    const text = entry.join(" ")
    const name = entry[0]?.replace(/^[•\-*·]\s*/, "").trim() ?? ""
    const issuerPatterns = [
      /(?:by|from|issued by|issuer)[:\s]*([^\n,]+)/i,
      /(?:AWS|Google|Microsoft|Meta|Oracle|IBM|Cisco|CompTIA|Coursera|Udemy|edX|Pluralsight)/i,
    ]
    let issuer = ""
    for (const pattern of issuerPatterns) {
      const match = text.match(pattern)
      if (match?.[1] ?? match?.[0]) {
        issuer = (match[1] ?? match[0] ?? "").trim()
        break
      }
    }

    const dates = extractDates(text)
    const urlMatch = text.match(URL_REGEX)
    const expiryMatch = text.match(/(?:expires?|valid until|expiry)[:\s]*([^\n,]+)/i)

    if (name && name.length < 120) {
      certs.push({
        name,
        issuer,
        date: dates[0] ?? "",
        url: urlMatch?.[0],
        expiryDate: expiryMatch?.[1]?.trim(),
      })
    }
  }

  return certs
}

// ─── Achievements Extraction ────────────────────────────────────────────────

function extractAchievements(sections: Record<string, string[]>): string[] {
  const lines = [
    ...(sections["achievements"] ?? []),
    ...(sections["accomplishments"] ?? []),
    ...(sections["awards"] ?? []),
    ...(sections["honors"] ?? []),
  ]

  return lines
    .filter((l) => l.trim().length > 5)
    .map((l) => l.replace(/^[•\-*·]\s*/, "").trim())
    .filter(Boolean)
}

// ─── Languages Extraction ───────────────────────────────────────────────────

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

// ─── Publications Extraction ────────────────────────────────────────────────

function extractPublications(sections: Record<string, string[]>): string[] {
  const lines = [
    ...(sections["publications"] ?? []),
    ...(sections["papers"] ?? []),
    ...(sections["research"] ?? []),
  ]

  return lines
    .filter((l) => l.trim().length > 10)
    .map((l) => l.replace(/^[•\-*·]\s*/, "").trim())
    .filter(Boolean)
}

// ─── Utility Helpers ────────────────────────────────────────────────────────

function extractDates(text: string): string[] {
  const rangeMatch = text.match(DATE_RANGE_REGEX)
  if (rangeMatch) {
    const parts = rangeMatch[0].split(/[-–—to]+/i)
    return parts.map((p) => p.trim())
  }

  const singleDates = text.match(DATE_REGEX) ?? []
  return singleDates
}

function splitIntoEntries(lines: string[]): string[][] {
  const entries: string[][] = []
  let current: string[] = []

  for (const line of lines) {
    const trimmed = line.trim()
    if (!trimmed) {
      if (current.length > 0) {
        entries.push(current)
        current = []
      }
      continue
    }

    const isEntryStart =
      (trimmed.match(/^[A-Z]/) &&
        (trimmed.includes(" - ") ||
          trimmed.includes(" | ") ||
          trimmed.match(DATE_RANGE_REGEX) ||
          trimmed.match(YEAR_ONLY_RANGE) ||
          trimmed.match(/^\d{4}/) ||
          trimmed.includes(" at ") ||
          trimmed.includes(", ") && trimmed.length < 80)) ||
      (trimmed.startsWith("•") || trimmed.startsWith("-") || trimmed.startsWith("*") || trimmed.startsWith("·"))

    const hasDateInRange =
      trimmed.match(DATE_RANGE_REGEX) || trimmed.match(YEAR_ONLY_RANGE)

    if (isEntryStart && hasDateInRange && current.length > 0) {
      entries.push(current)
      current = [trimmed]
    } else if (isEntryStart && current.length > 0 && current[0]?.match(/^[A-Z]/) && trimmed.match(/^[A-Z]/)) {
      entries.push(current)
      current = [trimmed]
    } else {
      current.push(trimmed)
    }
  }

  if (current.length > 0) entries.push(current)
  return entries
}
