import type { JobMatch, ResumeData, KeywordDensity } from "@/types"
import { clamp, tokenize, unique, countOccurrences, getSentences } from "./helpers"
import { DEGREE_KEYWORDS } from "./lexicon"
import { hasSemanticMatch, significantWords } from "./semantics"
import { parseJobDescription } from "./jd"
import { computeExperienceYears } from "./experience-years"

export interface EntityMatch {
  skillMatch: number
  keywordSim: number
  domainFit: number
  experienceFit: number
  educationFit: number
  softSkillFit: number
  actionVerbFit: number
  missingSkills: string[]
  missingKeywords: string[]
  keywordDensity: KeywordDensity[]
}

export interface EnhancedEntityMatch extends EntityMatch {
  jobTitle: string
  jobTitleMatch: number
  hardSkillMatch: number
  criticalRequirementMatch: number
  requiredSkillMatch: number
  preferredSkillMatch: number
  overallMatch: number
  matchedSkills: string[]
  missingRequirements: string[]
  partialMatches: { skill: string; evidence?: string }[]
  matchedResponsibilities: string[]
  missingResponsibilities: string[]
  responsibilityMatch: number
  certificationMatch: number
  seniorityFit: number
}

function wordsPresentRatio(phrase: string, text: string): { ratio: number; matched: string[]; missing: string[] } {
  const words = significantWords(phrase)
  const matched: string[] = []
  const missing: string[] = []
  for (const w of words) {
    if (hasSemanticMatch(w, text).matched) matched.push(w)
    else missing.push(w)
  }
  if (words.length === 0) return { ratio: 0, matched: [], missing: [] }
  return { ratio: matched.length / words.length, matched, missing }
}

export function extractEntityMatch(resume: ResumeData, rawText: string, jobDescription: string): EnhancedEntityMatch {
  const jdLower = jobDescription.toLowerCase()
  const resLower = rawText.toLowerCase()
  const jd = parseJobDescription(jobDescription)

  const jdSkills = jd.hardSkills
  const resSkills = unique([...new Set(resume.skills.flatMap((c) => c.skills.map((s) => s.name))), ...(rawText.toLowerCase().match(/\b[a-z0-9+#.]+/g) ?? [])])
  const resSkillSet = new Set(resSkills.map((s) => s.toLowerCase()))
  const jdSkillNames = jdSkills.map((s) => s.name)

  const missingSkills: string[] = []
  const matchedSkills: string[] = []
  const partialMatches: { skill: string; evidence?: string }[] = []
  let matchedWeight = 0
  let totalWeight = 0

  for (const skill of jdSkills) {
    const weight = skill.importance === "high" ? 2 : 1
    totalWeight += weight
    const inResume = hasSemanticMatch(skill.name, rawText).matched
    if (inResume) {
      matchedWeight += weight
      matchedSkills.push(skill.name)
    } else {
      const partial = wordsPresentRatio(skill.name, rawText)
      if (partial.ratio >= 0.5) {
        matchedWeight += weight * 0.5
        matchedSkills.push(skill.name)
        partialMatches.push({ skill: skill.name, evidence: `Found ${partial.matched.join(", ")} but missing "${partial.missing.join(", ")}"` })
      } else {
        missingSkills.push(skill.name)
      }
    }
  }

  const hardSkillMatch = totalWeight > 0 ? Math.round((matchedWeight / totalWeight) * 100) : 0

  const requiredSkills = jdSkills.filter((s) => s.importance === "high")
  const criticalRequirementMatch = requiredSkills.length > 0
    ? Math.round((requiredSkills.filter((s) => matchedSkills.includes(s.name)).length / requiredSkills.length) * 100)
    : 100

  const softSkills = jd.softSkills
  const softSkillMatch = softSkills.length > 0
    ? Math.round((softSkills.filter((s) => hasSemanticMatch(s.name, rawText).matched).length / softSkills.length) * 100)
    : 70

  const keywordSim = (() => {
    const jdTerms = tokenize(jobDescription).filter((w) => w.length > 2)
    const resTokens = new Set(tokenize(rawText))
    const jdSig = jdTerms.filter((w) => !["the", "and", "for", "with", "have", "will", "you", "your", "our", "team", "role"].includes(w))
    if (jdSig.length === 0) return 50
    let matched = 0
    for (const w of jdSig) if (resTokens.has(w) || hasSemanticMatch(w, rawText).matched) matched++
    return Math.round((matched / jdSig.length) * 100)
  })()

  const jdYears = jd.experienceYears.min
  const yearsResult = computeExperienceYears(resume.experience ?? [])
  const years = yearsResult.years ?? 0
  let experienceFit = 55
  if (jdYears > 0) {
    if (yearsResult.years === null) experienceFit = 55
    else if (years >= jdYears) experienceFit = 100
    else experienceFit = Math.max(20, Math.round((years / jdYears) * 100))
  } else {
    if (yearsResult.years === null) experienceFit = 55
    else experienceFit = years >= 1 ? 80 : years === 0 ? 55 : 80
  }

  const jdNeedsDegree = DEGREE_KEYWORDS.some((d) => jdLower.includes(d))
  const resHasDegree = DEGREE_KEYWORDS.some((d) => resLower.includes(d))
  let educationFit = 100
  if (jdNeedsDegree) {
    educationFit = resHasDegree ? 100 : 40
  }

  const certificationMatch = (() => {
    if (jd.certifications.length === 0) return 100
    const resCertLower = resume.certifications.map((c) => c.name.toLowerCase()).join(" ").toLowerCase()
    const matched = jd.certifications.filter((c) => resCertLower.includes(c.toLowerCase()) || resLower.includes(c.toLowerCase()))
    return Math.round((matched.length / jd.certifications.length) * 100)
  })()

  const resumeSentences = unique(getSentences(rawText).concat(resume.experience.flatMap((e) => [e.description, ...e.highlights]))).filter((s) => s.length > 10)
  const matchedResponsibilities: string[] = []
  const missingResponsibilities: string[] = []
  const partialResponsibilities: string[] = []
  for (const resp of jd.responsibilities) {
    if (resp.length < 15) continue
    let bestRatio = 0
    for (const sentence of resumeSentences) {
      const { ratio } = wordsPresentRatio(resp, sentence)
      if (ratio > bestRatio) bestRatio = ratio
    }
    if (bestRatio >= 0.7) matchedResponsibilities.push(resp)
    else if (bestRatio >= 0.4) partialResponsibilities.push(resp)
    else missingResponsibilities.push(resp)
  }
  const responsibilityMatch = jd.responsibilities.length > 0
    ? Math.round(((matchedResponsibilities.length + partialResponsibilities.length * 0.5) / jd.responsibilities.length) * 100)
    : 50

  const jdTitle = jd.title
  let jobTitleMatch = 50
  if (jdTitle) {
    const titleWords = significantWords(jdTitle)
    if (titleWords.length > 0) {
      const matched = titleWords.filter((w) => hasSemanticMatch(w, rawText).matched).length
      jobTitleMatch = Math.round((matched / titleWords.length) * 100)
    }
  }

  const domainFit = (() => {
    const jdDomain = /frontend|front-end/i.test(jobDescription) ? "Frontend Development" : /backend|back-end/i.test(jobDescription) ? "Backend Development" : /fullstack|full-stack/i.test(jobDescription) ? "Full-Stack Development" : /data science/i.test(jobDescription) ? "Data Science" : /machine learning|deep learning|ai|nlp/i.test(jobDescription) ? "Artificial Intelligence" : /devops|cloud/i.test(jobDescription) ? "DevOps / Cloud" : null
    if (!jdDomain) return 60
    const resDomain = /frontend|front-end|react|vue|angular/i.test(rawText) ? "Frontend Development" : /backend|back-end|node|express|spring|django/i.test(rawText) ? "Backend Development" : /fullstack|full-stack/i.test(rawText) ? "Full-Stack Development" : /data science|pandas|numpy/i.test(rawText) ? "Data Science" : /machine learning|deep learning|pytorch|tensorflow/i.test(rawText) ? "Artificial Intelligence" : /devops|docker|kubernetes|aws|ci\/cd/i.test(rawText) ? "DevOps / Cloud" : null
    return jdDomain === resDomain ? 100 : 45
  })()

  const seniorityFit = (() => {
    const jdSenior = /senior|sr\.?/i.test(jobDescription)
    const resSenior = /senior|sr\.?/i.test(rawText) || years >= 5
    const jdLead = /lead|staff|principal|manager|director/i.test(jobDescription)
    const resLead = /lead|staff|principal|manager|director/i.test(rawText) || years >= 8
    if (jdSenior && resSenior) return 100
    if (jdLead && resLead) return 100
    if ((jdSenior || jdLead) && !resSenior) return 40
    if ((jdSenior || jdLead) && resSenior) return 75
    return 80
  })()

  const jdFreq = tfVector(jobDescription)
  const topJdTerms = [...jdFreq.entries()].sort((a, b) => b[1] - a[1]).slice(0, 25)
  const missingKeywords: string[] = []
  const keywordDensity: KeywordDensity[] = []
  for (const [word, count] of topJdTerms) {
    if (word.length < 3 || /\d/.test(word)) continue
    const inResume = hasSemanticMatch(word, rawText).matched
    if (!inResume) missingKeywords.push(word)
    keywordDensity.push({ keyword: word, count: countOccurrences(resLower, word), importance: count >= 3 ? "high" : count === 2 ? "medium" : "low" })
  }
  for (const skill of jdSkillNames) {
    const existing = keywordDensity.find((k) => k.keyword === skill.toLowerCase())
    if (existing) existing.count = countOccurrences(resLower, skill.toLowerCase())
    else keywordDensity.push({ keyword: skill.toLowerCase(), count: countOccurrences(resLower, skill.toLowerCase()), importance: "high" })
  }

  const jdRequiredSkills = jd.hardSkills.filter((s) => s.requirement === "required")
  const jdPreferredSkills = jd.hardSkills.filter((s) => s.requirement === "preferred")
  const requiredSkillMatch = jdRequiredSkills.length > 0
    ? Math.round((jdRequiredSkills.filter((s) => matchedSkills.includes(s.name)).length / jdRequiredSkills.length) * 100)
    : 100
  const preferredSkillMatch = jdPreferredSkills.length > 0
    ? Math.round((jdPreferredSkills.filter((s) => matchedSkills.includes(s.name)).length / jdPreferredSkills.length) * 100)
    : 100

  const overallMatch = Math.round(
    hardSkillMatch * 0.3 +
      keywordSim * 0.2 +
      experienceFit * 0.15 +
      responsibilityMatch * 0.1 +
      jobTitleMatch * 0.05 +
      educationFit * 0.05 +
      certificationMatch * 0.05 +
      softSkillMatch * 0.05 +
      domainFit * 0.05
  )

  return {
    skillMatch: hardSkillMatch,
    keywordSim,
    domainFit,
    experienceFit,
    educationFit,
    softSkillFit: softSkillMatch,
    actionVerbFit: 60,
    missingSkills: unique(missingSkills).slice(0, 15),
    missingKeywords: unique(missingKeywords).slice(0, 15),
    keywordDensity,
    jobTitle: jdTitle,
    jobTitleMatch,
    hardSkillMatch,
    criticalRequirementMatch,
    requiredSkillMatch,
    preferredSkillMatch,
    overallMatch,
    matchedSkills: unique(matchedSkills),
    missingRequirements: unique(missingSkills).slice(0, 15),
    partialMatches,
    matchedResponsibilities,
    missingResponsibilities: missingResponsibilities.slice(0, 8),
    responsibilityMatch,
    certificationMatch,
    seniorityFit,
  }
}

function tfVector(text: string): Map<string, number> {
  const freq = new Map<string, number>()
  for (const w of tokenize(text)) {
    if (STOP.has(w)) continue
    freq.set(w, (freq.get(w) ?? 0) + 1)
  }
  return freq
}

const STOP = new Set([
  "the", "and", "for", "with", "from", "that", "this", "have", "has", "had", "was", "were", "are", "but", "not", "you",
  "your", "our", "their", "they", "them", "who", "what", "which", "when", "where", "how", "why", "will", "can", "could",
  "would", "should", "may", "might", "must", "all", "any", "each", "every", "some", "most", "other", "such", "than", "then",
  "there", "here", "into", "over", "under", "again", "further", "once", "only", "own", "same", "so", "too", "very", "also",
  "about", "between", "through", "during", "before", "after", "above", "below", "been", "being", "both", "does", "doing",
  "more", "just", "work", "using", "used", "use", "made", "make", "year", "years", "new", "one", "two", "time", "team",
  "role", "roles", "experience", "skills", "requirements", "responsibilities", "qualifications", "preferred", "nice", "have",
  "looking", "look", "seek", "seeking", "strong", "knowledge", "required", "requirement", "plus", "essential",
  "candidate", "candidates", "ideal", "want", "wanted", "expect", "expected", "well", "great", "join", "grow", "growing",
  "best", "exciting", "opportunity", "opportunities", "building", "someone", "including", "ability", "able", "proven",
  "familiar", "etc", "help", "helping", "day", "days", "hour", "hours", "week", "weeks", "month", "months", "please", "apply",
  "similar", "technology", "technologies", "software", "application", "applications", "systems", "system", "company",
  "product", "products", "customer", "customers", "user", "users", "developer", "engineers", "engineer", "engineering",
  "function", "functions", "build", "builds", "design", "designs", "designing", "develop", "developing", "development",
  "implement", "implementation", "stack", "full", "front", "back", "end", "level", "team", "teams", "value", "values",
  "part", "parts", "way", "ways", "need", "needs", "understand", "understanding", "job", "position", "role", "title",
  "working", "workplace", "environment", "env", "fellow", "together", "passion", "people", "world", "set",
  "wide", "range", "least", "etc", "plus", "strong", "including", "following",
])

const STANDARD_SECTION_HEADING = /^(?:professional\s+summary|summary|objective|work\s+experience|experience|employment\s+history|skills|technical\s+skills|education|academic\s+background|projects|project\s+experience|certifications|certificates|achievements|awards|honors\s*&?\s*awards|accomplishments|languages|publications|interests|references|personal\s+profile|career\s+objective):?$/i

export function buildMatch(entities: EnhancedEntityMatch, rawText: string, jobDescription: string): JobMatch {
  const matchPercentage = entities.overallMatch

  const lines = rawText.split(/\r?\n/)
  let structural = 100
  const multiColumnLines = lines.filter((l) => (l.match(/\|/g) ?? []).length >= 2).length
  if (multiColumnLines >= 3) structural -= 20
  if (lines.some((l) => l.includes("\t"))) structural -= 8
  if (Math.max(0, ...lines.map((l) => l.length)) > 200) structural -= 10
  const headingCount = lines.filter((l) => STANDARD_SECTION_HEADING.test(l.trim())).length
  if (headingCount < 3) structural -= 15
  const bulletCount = (rawText.match(/^[•▪●◦‣—-]/gm) ?? []).length
  if (bulletCount >= 5) structural += 5
  else if (bulletCount > 0) structural += 2
  structural = clamp(structural)
  const atsCompatibility = Math.round(clamp(structural * 0.5 + entities.keywordSim * 0.25 + entities.hardSkillMatch * 0.25))

  const suggestions: string[] = []
  if (entities.missingSkills.length > 0) {
    suggestions.push(`Add these in-demand skills from the job description: ${entities.missingSkills.slice(0, 6).join(", ")}.`)
  }
  if (entities.missingKeywords.length > 0) {
    suggestions.push(`Include keywords like ${entities.missingKeywords.slice(0, 5).join(", ")} that appear in the job description.`)
  }
  if (entities.experienceFit < 70) suggestions.push("Highlight relevant experience and years of work that align with the role requirements.")
  if (entities.responsibilityMatch < 60 && entities.missingResponsibilities.length > 0) {
    suggestions.push(`Add bullets that demonstrate: ${entities.missingResponsibilities.slice(0, 2).join(" ")}`)
  }
  if (entities.certificationMatch < 60) suggestions.push("Add relevant certifications required or preferred in the job description.")
  if (entities.jobTitleMatch < 60) suggestions.push("Mirror the target job title's terminology in your summary and role titles.")
  if (suggestions.length === 0) suggestions.push("Your resume aligns well with this job description. Tailor your most relevant projects to the top of the resume.")

  const improvementPlan: string[] = []
  if (entities.missingSkills.length > 0) improvementPlan.push(`Learn and add: ${entities.missingSkills.slice(0, 5).join(", ")}.`)
  if (entities.missingKeywords.length > 0) improvementPlan.push(`Add keywords: ${entities.missingKeywords.slice(0, 5).join(", ")}.`)
  if (entities.experienceFit < 70) improvementPlan.push("Quantify your achievements with metrics to compensate for less experience.")
  if (entities.responsibilityMatch < 60) improvementPlan.push("Rewrite bullets using phrasing found in the job description responsibilities.")
  if (entities.certificationMatch < 60) improvementPlan.push("List certifications that satisfy the job's credential requirements.")
  if (improvementPlan.length === 0) improvementPlan.push("Maintain this alignment and keep tailoring the resume per application.")

  const interviewProbability = Math.round(clamp(matchPercentage * 0.7 + Math.min(30, entities.keywordSim * 0.3), 5, 95))

  return {
    matchPercentage,
    missingKeywords: entities.missingKeywords,
    missingSkills: entities.missingSkills,
    keywordDensity: entities.keywordDensity,
    suggestions,
    improvementPlan,
    atsCompatibility,
    interviewProbability,
    jobTitle: entities.jobTitle,
    jobTitleMatch: entities.jobTitleMatch,
    hardSkillMatch: entities.hardSkillMatch,
    softSkillMatch: entities.softSkillFit,
    keywordMatch: entities.keywordSim,
    experienceMatch: entities.experienceFit,
    responsibilityMatch: entities.responsibilityMatch,
    educationMatch: entities.educationFit,
    certificationMatch: entities.certificationMatch,
    criticalRequirementMatch: entities.criticalRequirementMatch,
    requiredSkillMatch: entities.requiredSkillMatch,
    preferredSkillMatch: entities.preferredSkillMatch,
    overallMatch: entities.overallMatch,
    matchedSkills: entities.matchedSkills,
    missingRequirements: entities.missingRequirements,
    partialMatches: entities.partialMatches,
    matchedResponsibilities: entities.matchedResponsibilities,
    missingResponsibilities: entities.missingResponsibilities,
    seniorityFit: entities.seniorityFit,
  }
}
