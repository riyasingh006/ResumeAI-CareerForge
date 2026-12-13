export const ANALYSIS_VERSION = 4

export const SCORE_LABEL_GENERAL = "General ATS Compatibility Score"
export const SCORE_LABEL_JOB = "ATS Job Match Score"

export const CATEGORY_WEIGHTS: Record<string, number> = {
  "ATS Parsability": 20,
  "ATS Essentials": 10,
  "Section Completeness": 5,
  "Keyword & Skill Match": 20,
  "Job Description Alignment": 15,
  "Experience Relevance": 10,
  "Achievement & Impact": 5,
  "Content Quality": 5,
  "Recruiter Readiness": 5,
  "Seniority & Role Fit": 5,
}

// Categories whose weight depends on the presence of a job description.
// When no JD is provided these weights are redistributed proportionally
// across the remaining (JD-independent) categories.
export const JD_DEPENDENT_CATEGORIES = ["Keyword & Skill Match", "Job Description Alignment"]

export const JD_INDEPENDENT_CATEGORIES = [
  "ATS Parsability",
  "ATS Essentials",
  "Section Completeness",
  "Experience Relevance",
  "Achievement & Impact",
  "Content Quality",
  "Recruiter Readiness",
  "Seniority & Role Fit",
]

export const CATEGORY_ORDER = [
  "ATS Parsability",
  "ATS Essentials",
  "Section Completeness",
  "Keyword & Skill Match",
  "Job Description Alignment",
  "Experience Relevance",
  "Achievement & Impact",
  "Content Quality",
  "Recruiter Readiness",
  "Seniority & Role Fit",
]

export const MAX_CACHE_ENTRIES = 60
export const CACHE_TTL_MS = 15 * 60 * 1000

export const RESUME_TOP_N_KEYWORDS = 40
export const MAX_GRAMMAR_ISSUES = 12

export const CAREER_LEVELS = {
  intern: "Intern",
  entry: "Entry Level",
  mid: "Mid Level",
  senior: "Senior Level",
  lead: "Lead / Staff",
  manager: "Manager / Head",
} as const

export const DOMAIN_ALIASES: Record<string, string> = {
  frontend: "Frontend Development",
  backend: "Backend Development",
  fullstack: "Full-Stack Development",
  "full-stack": "Full-Stack Development",
  "mobile": "Mobile Development",
  devops: "DevOps / Cloud",
  "cloud": "DevOps / Cloud",
  ai: "Artificial Intelligence",
  ml: "Artificial Intelligence",
  "machine-learning": "Artificial Intelligence",
  "data-science": "Data Science",
  "data-engineering": "Data Engineering",
  "software-engineering": "Software Engineering",
  "web-development": "Web Development",
  product: "Product Management",
  "qa": "Quality Assurance",
  testing: "Quality Assurance",
  security: "Cybersecurity",
  ux: "UX / UI Design",
  ui: "UX / UI Design",
  "data-analyst": "Data Analytics",
  analytics: "Data Analytics",
}

export const SCORE_BANDS: { min: number; max: number; band: string }[] = [
  { min: 90, max: 100, band: "Excellent" },
  { min: 80, max: 89, band: "Strong" },
  { min: 70, max: 79, band: "Good" },
  { min: 60, max: 69, band: "Moderate" },
  { min: 0, max: 59, band: "Needs Improvement" },
]
