import type { ResumeData } from "@/types"
import { clamp, tokenize, countOccurrences } from "../helpers"
import { hasSemanticMatch } from "../semantics"
import { ACTION_VERBS, STRONG_ACTION_VERBS, WEAK_PHRASES, BUZZWORDS } from "../lexicon"
import { detectSkills, detectDomain, getMissingIndustrySkills, extractSkillsFromText, isKnownSkill } from "../skills-taxonomy"
import type { CategoryInput, KeywordReport, KeywordInfo } from "../types"

const STOP_WORDS = new Set([
  "the", "and", "for", "with", "from", "that", "this", "have", "has", "had", "was", "were", "are", "but", "not", "you",
  "your", "our", "their", "they", "them", "who", "what", "which", "when", "where", "how", "why", "will", "can", "could",
  "would", "should", "may", "might", "must", "all", "any", "each", "every", "some", "most", "other", "such", "than", "then",
  "there", "here", "into", "over", "under", "again", "further", "once", "only", "own", "same", "so", "too", "very", "also",
  "about", "between", "through", "during", "before", "after", "above", "below", "been", "being", "both", "does", "doing",
  "more", "just", "work", "using", "used", "use", "made", "make", "year", "years", "new", "one", "two", "time", "team",
])

function computeKeywordStats(text: string): Map<string, number> {
  const freq = new Map<string, number>()
  for (const w of tokenize(text)) {
    if (STOP_WORDS.has(w)) continue
    freq.set(w, (freq.get(w) ?? 0) + 1)
  }
  return freq
}

function isInResume(keyword: string, resumeText: string): { present: boolean; exact: boolean; evidence: string } {
  const match = hasSemanticMatch(keyword, resumeText)
  if (match.matched) {
    const exact = countOccurrences(resumeText, keyword) > 0
    return { present: true, exact, evidence: match.variant }
  }
  return { present: false, exact: false, evidence: "" }
}

function extractJdKeywords(jobDescription: string, resumeText: string): KeywordInfo[] {
  const jdLower = jobDescription.toLowerCase()
  const resLower = resumeText.toLowerCase()
  const jdFreq = computeKeywordStats(jobDescription)
  const skillHits = extractSkillsFromText(jobDescription)

  const scored = new Map<string, { importance: "high" | "medium" | "low"; inResume: boolean; count: number; matchType: "exact" | "semantic" | "missing"; evidence: string }>()

  const importantLine = /(required|must|essential|expert|proficient|strong|solid|deep|5\+|3\+|years of experience with|preferred)/i.test(jobDescription)

  for (const skill of skillHits) {
    const res = isInResume(skill, resumeText)
    const count = countOccurrences(jdLower, skill.toLowerCase())
    const important = importantLine || /(required|must|essential|expert|proficient|years of experience with)/i.test(jobDescription)
    scored.set(skill.toLowerCase(), {
      importance: important ? "high" : "medium",
      inResume: res.present,
      count: Math.max(1, count),
      matchType: res.present ? (res.exact ? "exact" : "semantic") : "missing",
      evidence: res.evidence,
    })
  }

  const sorted = [...jdFreq.entries()].sort((a, b) => b[1] - a[1]).slice(0, 25)
  for (const [word, count] of sorted) {
    if (word.length < 3 || scored.has(word)) continue
    if (/\d/.test(word)) continue
    if (isKnownSkill(word)) continue
    const res = isInResume(word, resumeText)
    if (resLower.includes(word)) continue
    scored.set(word, { importance: count >= 3 ? "high" : "medium", inResume: res.present, count, matchType: res.present ? (res.exact ? "exact" : "semantic") : "missing", evidence: res.evidence })
  }

  const infos: KeywordInfo[] = []
  for (const [kw, data] of scored) {
    infos.push({
      keyword: kw,
      count: data.count,
      importance: data.importance,
      inResume: data.inResume,
      source: "job",
      matchType: data.matchType,
      evidence: data.evidence,
    })
  }
  return infos
}

function extractIndustryKeywords(resumeText: string, domain: string): KeywordInfo[] {
  const resLower = resumeText.toLowerCase()
  const resFreq = computeKeywordStats(resumeText)
  const infos: KeywordInfo[] = []

  const missing = getMissingIndustrySkills(domain, extractSkillsFromText(resumeText))
  for (const skill of missing.slice(0, 12)) {
    infos.push({ keyword: skill, count: 0, importance: "medium", inResume: false, source: "industry" })
  }

  const knownSkills = new Set(extractSkillsFromText(resumeText).map((s) => s.toLowerCase()))
  for (const [word, count] of [...resFreq.entries()].sort((a, b) => b[1] - a[1]).slice(0, 20)) {
    if (knownSkills.has(word)) continue
    if (/^(i|im|my|a|an|as|at|in|on|to|of|by|be|or|if|it|is|its|we|they|he|she)$/.test(word)) continue
    infos.push({ keyword: word, count, importance: "low", inResume: true, source: "industry" })
  }
  return infos
}

export function analyzeKeywords(resume: ResumeData, rawText: string, domain: string, jobDescription?: string): KeywordReport {
  const resLower = rawText.toLowerCase()
  const infos = jobDescription ? extractJdKeywords(jobDescription, rawText) : extractIndustryKeywords(rawText, domain)

  const present = infos.filter((k) => k.inResume)
  const missing = infos.filter((k) => !k.inResume && k.source === "job")
  const semantic = infos.filter((k) => k.inResume && k.matchType === "semantic")
  const coverage = infos.length > 0 ? Math.round((present.length / infos.length) * 100) : 0

  const resFreq = computeKeywordStats(rawText)
  const totalWords = tokenize(rawText).length
  const duplicates: { keyword: string; count: number }[] = []
  for (const [w, c] of resFreq) {
    if (c >= 4 && w.length > 3 && c / Math.max(1, totalWords) > 0.012) duplicates.push({ keyword: w, count: c })
  }
  duplicates.sort((a, b) => b.count - a.count)

  const strongKeywords: string[] = []
  const weakKeywords: string[] = []
  const resWords = new Set(tokenize(rawText))
  for (const v of STRONG_ACTION_VERBS) if (resWords.has(v)) strongKeywords.push(v)
  for (const v of WEAK_PHRASES) if (resLower.includes(v)) weakKeywords.push(v)
  for (const b of BUZZWORDS) if (resLower.includes(b)) weakKeywords.push(b)

  const stuffing = duplicates.some((d) => d.count >= 7) || (duplicates.length >= 4 && totalWords < 900)

  return { present, missing, semantic, duplicates, strongKeywords, weakKeywords, coverage, stuffing }
}

export function scoreKeywords(report: KeywordReport, _resume: ResumeData, rawText: string, _domain: string, jobDescription?: string): CategoryInput {
  const { present, missing, coverage, duplicates, stuffing, strongKeywords, weakKeywords } = report
  const knownSkills = new Set(extractSkillsFromText(rawText).map((s) => s.toLowerCase()))
  let score = 0

  if (jobDescription) {
    const highImportance = present.filter((k) => k.importance === "high")
    const requiredTotal = [...new Set([...present, ...missing])].filter((k) => k.importance === "high")
    if (requiredTotal.length > 0) {
      score += Math.round((highImportance.length / requiredTotal.length) * 40)
    }
    score += Math.round(coverage * 0.35)
    if (coverage >= 60 && highImportance.length >= 3) score += 10
  } else {
    const resFreq = computeKeywordStats(rawText)
    const skillCount = knownSkills.size
    if (skillCount >= 10) score += 30
    else if (skillCount >= 5) score += 18
    else if (skillCount > 0) score += 8

    const keywordDiversity = resFreq.size
    if (keywordDiversity >= 60) score += 25
    else if (keywordDiversity >= 30) score += 15
    else if (keywordDiversity > 0) score += 6

    const strongCount = strongKeywords.length
    if (strongCount >= 8) score += 20
    else if (strongCount >= 4) score += 12
    else if (strongCount > 0) score += 5
  }

  if (strongKeywords.length >= 8) score += 10
  else if (strongKeywords.length >= 4) score += 6

  if (weakKeywords.length > 0) score -= Math.min(20, weakKeywords.length * 4)
  if (duplicates.length > 0) score -= Math.min(15, duplicates.length * 3)
  if (stuffing) score -= 10

  let feedback = ""
  if (jobDescription) {
    if (coverage >= 70) feedback = `Strong keyword alignment with the job description (${coverage}% coverage). Focus on the ${missing.length} missing terms.`
    else if (coverage >= 40) feedback = `Partial keyword coverage (${coverage}%). Add the missing required terms like ${missing.slice(0, 4).map((m) => m.keyword).join(", ")} to improve your match.`
    else feedback = `Keyword coverage is low (${coverage}%). Study the job description and mirror its key technologies, tools and required qualifications.`
  } else {
    if (score >= 70) feedback = "Good keyword usage with a diverse technical vocabulary and strong action verbs."
    else if (score >= 45) feedback = "Keywords are present but limited. Add more technologies and industry-standard terms relevant to your role."
    else feedback = "The resume uses few industry keywords. List specific technologies, frameworks and tools relevant to your target role."
  }

  return {
    key: "keywords",
    name: "Keyword Optimization",
    weight: 10,
    score: clamp(score),
    feedback,
    details: { coverage, presentCount: present.length, missingCount: missing.length, stuffing, keywordCount: extractSkillsFromText(rawText).length },
  }
}
