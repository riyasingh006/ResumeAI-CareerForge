import type { ResumeData, ATSScore, ScoreCategory, AIAnalysis } from "@/types"
import { analyzeResume } from "@/lib/ai/client"
import { extractKeywords } from "@/lib/utils"
import {
  ACTION_VERBS,
} from "./keywords"

const CATEGORY_WEIGHTS: Record<string, number> = {
  "Format & Structure": 10,
  "Contact Information": 8,
  "Skills Presentation": 15,
  "Experience Quality": 18,
  Education: 10,
  Projects: 12,
  Certifications: 7,
  "Grammar & Language": 5,
  "Action Verbs Usage": 5,
  "Achievement Impact": 10,
}

// ─── Main Scoring Function ──────────────────────────────────────────────────

export async function calculateATSScore(
  resume: ResumeData,
  jobDescription?: string
): Promise<ATSScore> {
  try {
    return await analyzeResume(resume)
  } catch {
    return calculateLocalATSScore(resume, jobDescription)
  }
}

// ─── Local Fallback Scoring ─────────────────────────────────────────────────

function calculateLocalATSScore(
  resume: ResumeData,
  jobDescription?: string
): ATSScore {
  const categories = [
    calculateFormatScore(resume),
    calculateContactScore(resume),
    calculateSkillsScore(resume),
    calculateExperienceScore(resume),
    calculateEducationScore(resume),
    calculateProjectScore(resume),
    calculateCertificationScore(resume),
    calculateGrammarScore(resume),
    calculateActionVerbScore(resume),
    calculateAchievementScore(resume),
  ]

  const overall = Math.round(
    categories.reduce((acc, c) => acc + c.score * (c.weight / 100), 0)
  )

  const allSkills = resume.skills.flatMap((s) => s.skills.map((sk) => sk.name))
  const resumeText = resume.rawText.toLowerCase()

  let missingKeywords: string[] = []
  let missingSkills: string[] = []

  if (jobDescription) {
    const jobKeywords = extractKeywords(jobDescription)
    const resumeKeywords = extractKeywords(resume.rawText)

    missingKeywords = jobKeywords.filter(
      (k) => !resumeKeywords.some((rk) => rk.includes(k) || k.includes(rk))
    )

    const jobSkillLower = jobKeywords.map((k) => k.toLowerCase())
    missingSkills = jobSkillLower.filter(
      (k) => !allSkills.some((s) => s.toLowerCase().includes(k) || k.includes(s.toLowerCase()))
    )
  }

  const suggestions = generateSuggestions(categories, resume, missingSkills)

  return {
    overall,
    categories,
    missingKeywords: missingKeywords.slice(0, 15),
    missingSkills: missingSkills.slice(0, 10),
    suggestions,
    aiAnalysis: buildLocalAIAnalysis(overall, categories, resume, missingSkills),
  }
}

// ─── Category Scoring Functions ─────────────────────────────────────────────

function calculateFormatScore(resume: ResumeData): ScoreCategory {
  let score = 0
  const feedback: string[] = []

  const lines = resume.rawText.split("\n").filter((l) => l.trim())
  if (lines.length >= 20 && lines.length <= 200) {
    score += 25
  } else if (lines.length > 200) {
    score += 15
    feedback.push("Resume may be too long. Keep it under 2 pages.")
  } else {
    score += 10
    feedback.push("Resume appears short. Add more detail.")
  }

  if (resume.rawText.includes("•") || resume.rawText.includes("- ")) score += 15

  const hasSections = [
    resume.education.length > 0,
    resume.experience.length > 0,
    resume.skills.length > 0,
    resume.personalInfo.summary.length > 0,
  ].filter(Boolean).length
  score += hasSections * 12

  if (resume.personalInfo.name) score += 10

  const wordCount = resume.rawText.split(/\s+/).length
  if (wordCount >= 200 && wordCount <= 800) score += 10

  score = Math.min(100, score)
  if (feedback.length === 0) {
    feedback.push(score >= 70 ? "Good format and structure." : "Improve format with consistent sections.")
  }

  return {
    name: "Format & Structure",
    score,
    weight: CATEGORY_WEIGHTS["Format & Structure"],
    feedback: feedback.join(" "),
  }
}

function calculateContactScore(resume: ResumeData): ScoreCategory {
  let score = 0
  const feedback: string[] = []

  if (resume.personalInfo.name) score += 20
  if (resume.personalInfo.email) score += 25
  if (resume.personalInfo.phone) score += 20
  if (resume.personalInfo.linkedin) score += 15
  if (resume.personalInfo.github) score += 10
  if (resume.personalInfo.portfolio) score += 5

  const emailValid = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(resume.personalInfo.email)
  if (resume.personalInfo.email && !emailValid) {
    score -= 10
    feedback.push("Email format appears invalid.")
  }

  if (!resume.personalInfo.linkedin) feedback.push("Add LinkedIn profile for better visibility.")
  if (!resume.personalInfo.github) feedback.push("Add GitHub profile to showcase code.")

  score = Math.max(0, Math.min(100, score))
  if (feedback.length === 0) {
    feedback.push("Contact information is complete.")
  }

  return {
    name: "Contact Information",
    score,
    weight: CATEGORY_WEIGHTS["Contact Information"],
    feedback: feedback.join(" "),
  }
}

function calculateSkillsScore(resume: ResumeData): ScoreCategory {
  let score = 0
  const feedback: string[] = []
  const totalSkills = resume.skills.reduce((acc, s) => acc + s.skills.length, 0)

  if (totalSkills > 0) score += 30
  if (totalSkills >= 5) score += 15
  if (totalSkills >= 10) score += 10
  if (totalSkills >= 15) score += 10

  if (resume.skills.length >= 2) score += 15

  const hasLevels = resume.skills.some((s) =>
    s.skills.some((sk) => sk.level && sk.level !== "beginner")
  )
  if (hasLevels) score += 10

  const categories = resume.skills.map((s) => s.category.toLowerCase())
  if (categories.some((c) => c.includes("language"))) score += 5
  if (categories.some((c) => c.includes("framework") || c.includes("tool"))) score += 5

  score = Math.min(100, score)

  if (totalSkills < 5) feedback.push("Add more relevant skills (aim for 10-15+).")
  if (!hasLevels) feedback.push("Consider adding skill proficiency levels.")
  if (resume.skills.length < 2) feedback.push("Categorize your skills for better readability.")
  if (feedback.length === 0) feedback.push("Skills section is well-organized.")

  return {
    name: "Skills Presentation",
    score,
    weight: CATEGORY_WEIGHTS["Skills Presentation"],
    feedback: feedback.join(" "),
  }
}

function calculateExperienceScore(resume: ResumeData): ScoreCategory {
  let score = 0
  const feedback: string[] = []

  if (resume.experience.length > 0) score += 30
  if (resume.experience.length >= 2) score += 15
  if (resume.experience.length >= 3) score += 10

  const hasDescriptions = resume.experience.filter((e) => e.description.length > 20).length
  score += Math.min(20, hasDescriptions * 7)

  const hasHighlights = resume.experience.filter((e) => e.highlights.length > 0).length
  score += Math.min(15, hasHighlights * 5)

  const hasMetrics = resume.experience.some((e) =>
    e.description.match(/\d+%|\$\d+|\d+\+?|\d+x/i) ||
    e.highlights.some((h) => h.match(/\d+%|\$\d+|\d+\+?|\d+x/))
  )
  if (hasMetrics) score += 10

  const hasCurrentRole = resume.experience.some((e) => e.current || /present/i.test(e.endDate))
  if (hasCurrentRole) score += 5

  score = Math.min(100, score)

  if (resume.experience.length === 0) feedback.push("Add work experience entries.")
  if (!hasMetrics) feedback.push("Add quantifiable metrics to your experience (e.g., '20% improvement').")
  if (hasHighlights === 0 && resume.experience.length > 0) {
    feedback.push("Add bullet-point highlights to each role.")
  }
  if (feedback.length === 0) feedback.push("Experience section looks strong.")

  return {
    name: "Experience Quality",
    score,
    weight: CATEGORY_WEIGHTS["Experience Quality"],
    feedback: feedback.join(" "),
  }
}

function calculateEducationScore(resume: ResumeData): ScoreCategory {
  let score = 0
  const feedback: string[] = []

  if (resume.education.length > 0) score += 40
  if (resume.education.length >= 2) score += 15

  const hasGPA = resume.education.some((e) => e.gpa)
  if (hasGPA) score += 10

  const hasInstitution = resume.education.every((e) => e.institution)
  if (hasInstitution && resume.education.length > 0) score += 15

  const hasField = resume.education.some((e) => e.field)
  if (hasField) score += 10

  const hasDates = resume.education.some((e) => e.startDate || e.endDate)
  if (hasDates) score += 10

  score = Math.min(100, score)

  if (resume.education.length === 0) feedback.push("Add your education details.")
  if (!hasGPA) feedback.push("Consider adding GPA if above 3.5.")
  if (feedback.length === 0) feedback.push("Education section is complete.")

  return {
    name: "Education",
    score,
    weight: CATEGORY_WEIGHTS["Education"],
    feedback: feedback.join(" "),
  }
}

function calculateProjectScore(resume: ResumeData): ScoreCategory {
  let score = 0
  const feedback: string[] = []

  if (resume.projects.length > 0) score += 30
  if (resume.projects.length >= 2) score += 15
  if (resume.projects.length >= 3) score += 10

  const hasDescriptions = resume.projects.filter((p) => p.description.length > 20).length
  score += Math.min(20, hasDescriptions * 7)

  const hasTechs = resume.projects.filter((p) => p.technologies.length > 0).length
  score += Math.min(15, hasTechs * 5)

  const hasLinks = resume.projects.filter((p) => p.url || p.github).length
  score += Math.min(10, hasLinks * 5)

  score = Math.min(100, score)

  if (resume.projects.length === 0) feedback.push("Add project entries to showcase your work.")
  if (resume.projects.length > 0 && hasTechs === 0) {
    feedback.push("List technologies used in your projects.")
  }
  if (hasLinks === 0 && resume.projects.length > 0) {
    feedback.push("Add live demo or GitHub links to projects.")
  }
  if (feedback.length === 0) feedback.push("Projects section is well-presented.")

  return {
    name: "Projects",
    score,
    weight: CATEGORY_WEIGHTS["Projects"],
    feedback: feedback.join(" "),
  }
}

function calculateCertificationScore(resume: ResumeData): ScoreCategory {
  let score = 0
  const feedback: string[] = []

  if (resume.certifications.length > 0) score += 40
  if (resume.certifications.length >= 2) score += 25
  if (resume.certifications.length >= 3) score += 15

  const hasIssuer = resume.certifications.filter((c) => c.issuer).length
  score += Math.min(10, hasIssuer * 5)

  const hasDates = resume.certifications.filter((c) => c.date).length
  score += Math.min(10, hasDates * 5)

  score = Math.min(100, score)

  if (resume.certifications.length === 0) {
    feedback.push("Consider adding relevant certifications to stand out.")
  } else {
    feedback.push("Certifications add credibility to your profile.")
  }

  return {
    name: "Certifications",
    score,
    weight: CATEGORY_WEIGHTS["Certifications"],
    feedback: feedback.join(" "),
  }
}

function calculateGrammarScore(resume: ResumeData): ScoreCategory {
  let score = 75
  const feedback: string[] = []

  const text = resume.rawText
  if (text.match(/\s{2,}/g)) score -= 5
  if (text.match(/[.!?]\s*[a-z]/)) score -= 5
  if (text.match(/[^.!?]\s*$/)) score += 5

  const sentences = text.split(/[.!?]+/).filter((s) => s.trim().length > 0)
  const avgSentenceLength = text.split(/\s+/).length / Math.max(sentences.length, 1)
  if (avgSentenceLength > 40) {
    score -= 10
    feedback.push("Some sentences are too long. Break them up.")
  }

  score = Math.max(30, Math.min(100, score))
  if (feedback.length === 0) feedback.push("Grammar and writing quality are acceptable.")

  return {
    name: "Grammar & Language",
    score,
    weight: CATEGORY_WEIGHTS["Grammar & Language"],
    feedback: feedback.join(" "),
  }
}

function calculateActionVerbScore(resume: ResumeData): ScoreCategory {
  let score = 0
  const feedback: string[] = []
  const text = resume.rawText.toLowerCase()

  const usedVerbs = ACTION_VERBS.filter((verb) =>
    text.includes(verb.toLowerCase())
  )
  score = Math.min(100, usedVerbs.length * 8)

  const bulletPoints = resume.rawText.split("\n").filter(
    (l) => l.trim().startsWith("•") || l.trim().startsWith("-") || l.trim().startsWith("*")
  )

  const bulletsStartingWithVerb = bulletPoints.filter((b) => {
    const firstWord = b.replace(/^[•\-*·]\s*/, "").trim().split(/\s+/)[0]?.toLowerCase()
    return firstWord && ACTION_VERBS.some((v) => v.toLowerCase() === firstWord)
  })

  if (bulletPoints.length > 0) {
    const verbRatio = bulletsStartingWithVerb.length / bulletPoints.length
    if (verbRatio > 0.6) score += 20
    else if (verbRatio > 0.3) score += 10
  }

  score = Math.min(100, score)

  if (usedVerbs.length < 5) {
    feedback.push("Use more action verbs (e.g., Led, Developed, Implemented).")
  } else {
    feedback.push(`Good use of action verbs (${usedVerbs.length} found).`)
  }

  return {
    name: "Action Verbs Usage",
    score,
    weight: CATEGORY_WEIGHTS["Action Verbs Usage"],
    feedback: feedback.join(" "),
  }
}

function calculateAchievementScore(resume: ResumeData): ScoreCategory {
  let score = 0
  const feedback: string[] = []

  if (resume.achievements.length > 0) score += 30
  if (resume.achievements.length >= 3) score += 20
  if (resume.achievements.length >= 5) score += 15

  const hasMetrics = resume.achievements.filter((a) =>
    a.match(/\d+%|\$\d+|\d+\+?|\d+x|ranked|top \d+/i)
  ).length
  score += Math.min(20, hasMetrics * 10)

  const expWithHighlights = resume.experience.filter((e) =>
    e.highlights.some((h) => h.match(/\d+%|\$\d+|\d+\+?|\d+x/))
  ).length
  score += Math.min(15, expWithHighlights * 5)

  score = Math.min(100, score)

  if (resume.achievements.length === 0 && resume.experience.every((e) => e.highlights.length === 0)) {
    feedback.push("Add quantifiable achievements to stand out.")
  } else if (hasMetrics === 0) {
    feedback.push("Include specific numbers and metrics in achievements.")
  } else {
    feedback.push("Strong use of quantifiable achievements.")
  }

  return {
    name: "Achievement Impact",
    score,
    weight: CATEGORY_WEIGHTS["Achievement Impact"],
    feedback: feedback.join(" "),
  }
}

// ─── Suggestions Generator ──────────────────────────────────────────────────

function generateSuggestions(
  categories: ScoreCategory[],
  resume: ResumeData,
  missingSkills: string[]
): string[] {
  const suggestions: string[] = []

  const lowCategories = categories
    .filter((c) => c.score < 60)
    .sort((a, b) => a.score - b.score)

  for (const cat of lowCategories.slice(0, 3)) {
    suggestions.push(`Improve "${cat.name}": ${cat.feedback}`)
  }

  if (resume.personalInfo.summary.length < 50) {
    suggestions.push("Add a compelling professional summary (3-5 sentences).")
  }

  if (missingSkills.length > 0) {
    suggestions.push(`Add missing skills: ${missingSkills.slice(0, 5).join(", ")}.`)
  }

  const allDescriptions = [
    ...resume.experience.map((e) => e.description),
    ...resume.projects.map((p) => p.description),
  ]
  const hasPassiveVoice = allDescriptions.some((d) =>
    /\b(was|were|been|being)\s+\w+ed\b/i.test(d)
  )
  if (hasPassiveVoice) {
    suggestions.push("Replace passive voice with active voice for stronger impact.")
  }

  if (suggestions.length < 3) {
    suggestions.push("Tailor your resume keywords to match the target job description.")
    suggestions.push("Keep your resume updated with latest projects and achievements.")
  }

  return suggestions
}

// ─── AI Analysis Builder ────────────────────────────────────────────────────

function buildLocalAIAnalysis(
  overall: number,
  categories: ScoreCategory[],
  resume: ResumeData,
  missingSkills: string[]
): AIAnalysis {
  const totalSkills = resume.skills.reduce((acc, s) => acc + s.skills.length, 0)
  const totalExp = resume.experience.length
  const totalProjects = resume.projects.length

  return {
    professionalSummary: `${resume.personalInfo.name || "The candidate"} demonstrates ${overall >= 70 ? "a strong" : "a developing"} professional profile with ${totalSkills} skills across ${resume.skills.length} categories, ${totalExp} work experience entries, and ${totalProjects} projects.`,
    strengths: [
      totalSkills > 10 ? `Comprehensive skill set (${totalSkills} skills)` : "Clear skill presentation",
      totalExp > 0 ? `${totalExp} work experience entries` : "Education foundation",
      totalProjects > 0 ? `${totalProjects} projects showcased` : "Basic project structure",
    ].filter(Boolean),
    weaknesses: missingSkills.length > 0
      ? [`Missing ${missingSkills.length} skills for target role`, "Could add more quantifiable achievements"]
      : ["Could improve formatting consistency", "Consider adding more certifications"],
    grammarSuggestions: [
      "Use strong action verbs at the start of bullet points",
      "Quantify achievements with specific metrics",
      "Maintain consistent verb tense throughout",
    ],
    formattingSuggestions: [
      "Use consistent bullet point style throughout",
      "Ensure proper spacing between sections",
      "Keep resume length to 1-2 pages",
    ],
    achievementSuggestions: [
      "Add numbers, percentages, and dollar amounts to achievements",
      "Start each bullet point with an action verb",
      "Focus on impact and results rather than responsibilities",
    ],
    projectSuggestions: [
      "Include live demo links and GitHub repositories",
      "Describe the problem solved, not just the technologies used",
      "Highlight the impact or user reach of your projects",
    ],
    certificationSuggestions: missingSkills.length > 0
      ? [`Consider getting certified in: ${missingSkills.slice(0, 3).join(", ")}`]
      : ["Industry certifications add credibility"],
    internshipSuggestions: totalExp === 0
      ? ["Add internship or volunteer experience to demonstrate practical skills"]
      : ["Continue building professional experience"],
    salaryEstimate: overall >= 80 ? "$90,000 - $150,000" : overall >= 60 ? "$60,000 - $100,000" : "$40,000 - $70,000",
    interviewReadinessScore: Math.min(95, overall + 5),
    hiringProbability: Math.min(95, Math.max(10, overall - 10)),
    resumeRanking: `Top ${Math.max(5, 100 - overall)}% of resumes`,
    recruiterImpression: overall >= 75
      ? "A well-crafted resume that demonstrates strong qualifications and clear career progression."
      : "A resume with solid foundations that could benefit from more quantifiable achievements and optimization.",
    resumeQuality: overall,
  }
}
