import type { ResumeData, ResumeSectionFindings } from "@/types"
import { getLines } from "./helpers"
import { hasSemanticMatch } from "./semantics"

interface SectionDef {
  key: string
  label: string
  weight: number
  present: (resume: ResumeData, text: string, present: string[]) => boolean
  complete: (resume: ResumeData, text: string) => boolean
}

const coreNames = ["summary", "experience", "education", "skills", "projects", "achievements", "certifications", "languages"]

const SECTIONS: SectionDef[] = [
  {
    key: "contact",
    label: "Contact Information",
    weight: 10,
    present: (resume) => !!resume.personalInfo.email || !!resume.personalInfo.name,
    complete: (resume) => !!resume.personalInfo.email && !!resume.personalInfo.phone,
  },
  {
    key: "summary",
    label: "Professional Summary / Objective",
    weight: 15,
    present: (_r, _t, present) => present.includes("summary"),
    complete: (resume, text) => {
      const lower = text.toLowerCase()
      const m = lower.match(/(?:professional summary|career objective|objective|summary|profile|about me|executive summary)\s*[:]?\s*([\s\S]{0,600})/i)
      const len = m ? m[1].trim().split(/\s+/).length : 0
      return len >= 15
    },
  },
  {
    key: "experience",
    label: "Work Experience",
    weight: 20,
    present: (resume, _t, present) => resume.experience.length > 0 || present.includes("experience"),
    complete: (resume) => resume.experience.filter((e) => e.company && e.position).length >= 1 && resume.experience.some((e) => e.startDate || e.endDate),
  },
  {
    key: "education",
    label: "Education",
    weight: 10,
    present: (resume, _t, present) => resume.education.length > 0 || present.includes("education"),
    complete: (resume) => resume.education.some((e) => e.institution && e.degree && (e.startDate || e.endDate)),
  },
  {
    key: "skills",
    label: "Skills",
    weight: 15,
    present: (resume, _t, present) => resume.skills.length > 0 || present.includes("skills"),
    complete: (resume, text) => {
      const skills = resume.skills.reduce((acc, c) => acc + c.skills.length, 0)
      return skills >= 5 || (text.toLowerCase().split(",").length > 8)
    },
  },
  {
    key: "projects",
    label: "Projects",
    weight: 10,
    present: (resume, _t, present) => resume.projects.length > 0 || present.includes("projects"),
    complete: (resume) => resume.projects.some((p) => p.name && p.description),
  },
  {
    key: "certifications",
    label: "Certifications & Training",
    weight: 5,
    present: (resume, _t, present) => resume.certifications.length > 0 || present.includes("certifications"),
    complete: (resume) => resume.certifications.some((c) => c.name),
  },
  {
    key: "achievements",
    label: "Achievements / Awards",
    weight: 5,
    present: (resume, _t, present) => resume.achievements.length > 0 || (resume.awards?.length ?? 0) > 0 || present.includes("achievements"),
    complete: (resume) => resume.achievements.length >= 1 || (resume.awards?.length ?? 0) >= 1,
  },
  {
    key: "languages",
    label: "Languages",
    weight: 5,
    present: (resume, _t, present) => resume.languages.length > 0 || present.includes("languages"),
    complete: (resume) => resume.languages.length >= 1,
  },
  {
    key: "volunteer",
    label: "Volunteer / Leadership",
    weight: 3,
    present: (resume, _t, present) => (resume.volunteer?.length ?? 0) > 0 || (resume.leadership?.length ?? 0) > 0 || present.includes("interests"),
    complete: (resume) => (resume.volunteer?.length ?? 0) >= 1 || (resume.leadership?.length ?? 0) >= 1,
  },
  {
    key: "publications",
    label: "Publications / Research",
    weight: 2,
    present: (resume, _t, present) => resume.publications.length > 0 || present.includes("publications"),
    complete: (resume) => resume.publications.length >= 1,
  },
]

export function analyzeSectionsComplete(resume: ResumeData, rawText: string): { score: number; findings: ResumeSectionFindings } {
  const text = rawText ?? ""
  const lower = text.toLowerCase()
  const lines = getLines(text)

  const present = new Set<string>()
  for (const s of SECTIONS) if (s.present(resume, text, [])) present.add(s.key)
  for (const name of coreNames) {
    if (present.has(name)) continue
    if (hasSemanticMatch(name, text).matched) present.add(name)
  }

  const presentList = [...present]
  const missingList = SECTIONS.filter((s) => !present.has(s.key)).map((s) => s.label)

  const incompleteList: string[] = []
  for (const s of SECTIONS) {
    if (present.has(s.key) && !s.complete(resume, text)) incompleteList.push(s.label)
  }

  let score = 0
  for (const s of SECTIONS) {
    if (!present.has(s.key)) continue
    if (s.complete(resume, text)) score += s.weight
    else score += s.weight * 0.5
  }
  score = Math.round(score)

  const duplicates: string[] = []
  for (const name of coreNames) {
    const occurrences = lower.split(name).length - 1
    if (occurrences >= 2) duplicates.push(name)
  }

  const poorlyNamed: string[] = []
  const creativeHeaders = [
    ["career journey", "experience"],
    ["my story", "summary"],
    ["what i do", "summary"],
    ["skill set", "skills"],
    ["tech arsenal", "skills"],
    ["toolbox", "skills"],
    ["professional background", "experience"],
    ["academic background", "education"],
    ["what i've done", "experience"],
  ]
  for (const [header, canonical] of creativeHeaders) {
    if (hasSemanticMatch(header, text).matched && !hasSemanticMatch(canonical, text).matched) {
      poorlyNamed.push(header)
    }
  }

  const orderingIssues: string[] = []
  const order: { key: string; label: string }[] = [
    { key: "contact", label: "Contact Information" },
    { key: "summary", label: "Summary/Objective" },
    { key: "experience", label: "Work Experience" },
    { key: "skills", label: "Skills" },
    { key: "education", label: "Education" },
  ]
  const indices = new Map<string, number>()
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]
    for (const o of order) {
      if (!indices.has(o.key) && hasSemanticMatch(o.label.toLowerCase(), line).matched && line.length < 50) indices.set(o.key, i)
    }
  }
  if (indices.has("summary") && indices.has("experience") && (indices.get("summary") ?? 0) > (indices.get("experience") ?? 0)) {
    orderingIssues.push("Summary/Objective appears after Work Experience. Place it before experience.")
  }
  if (indices.has("skills") && indices.has("experience") && (indices.get("skills") ?? 0) < (indices.get("experience") ?? 0) && (indices.get("experience") ?? 0) - (indices.get("skills") ?? 0) > 15) {
    orderingIssues.push("Skills section placed before Work Experience. Conventional order is Contact, Summary, Experience, Skills, Education.")
  }

  const findings: ResumeSectionFindings = {
    present: presentList,
    missing: missingList,
    duplicates,
    poorlyNamed,
    incomplete: incompleteList,
    orderingIssues,
  }

  return { score, findings }
}
