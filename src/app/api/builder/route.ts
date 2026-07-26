import { NextRequest, NextResponse } from "next/server"
import type { ResumeData } from "@/types"
import { generateId } from "@/lib/utils"

interface ResumeTemplate {
  id: string
  name: string
  description: string
  category: string
  features: string[]
}

const TEMPLATES: ResumeTemplate[] = [
  {
    id: "modern",
    name: "Modern",
    description: "Clean, modern design with accent colors and section dividers.",
    category: "professional",
    features: ["Two-column layout", "Skills bar chart", "Timeline experience", "Icon-based sections"],
  },
  {
    id: "classic",
    name: "Classic",
    description: "Traditional single-column layout preferred by ATS systems.",
    category: "professional",
    features: ["Single-column", "ATS-friendly", "Standard formatting", "Clean typography"],
  },
  {
    id: "minimal",
    name: "Minimal",
    description: "Minimalist design focusing on content with generous whitespace.",
    category: "creative",
    features: ["Minimal design", "Emphasis on content", "Subtle typography", "Elegant spacing"],
  },
  {
    id: "executive",
    name: "Executive",
    description: "Sophisticated design for senior-level professionals.",
    category: "professional",
    features: ["Executive summary", "Leadership focus", "Achievement highlights", "Professional fonts"],
  },
  {
    id: "creative",
    name: "Creative",
    description: "Bold, creative layout for designers and creative professionals.",
    category: "creative",
    features: ["Color accents", "Visual hierarchy", "Project showcase", "Portfolio integration"],
  },
  {
    id: "technical",
    name: "Technical",
    description: "Optimized for technical roles with skills visualization.",
    category: "technical",
    features: ["Skills matrix", "Project links", "Technical focus", "GitHub integration"],
  },
]

interface BuilderData {
  personalInfo?: Partial<ResumeData["personalInfo"]>
  education?: ResumeData["education"]
  experience?: ResumeData["experience"]
  skills?: ResumeData["skills"]
  projects?: ResumeData["projects"]
  certifications?: ResumeData["certifications"]
  achievements?: string[]
  languages?: string[]
  publications?: string[]
  template?: string
}

function formatResume(data: BuilderData): ResumeData {
  return {
    id: generateId(),
    fileName: "formatted-resume.txt",
    rawText: "",
    personalInfo: {
      name: data.personalInfo?.name ?? "",
      email: data.personalInfo?.email ?? "",
      phone: data.personalInfo?.phone ?? "",
      linkedin: data.personalInfo?.linkedin ?? "",
      github: data.personalInfo?.github ?? "",
      portfolio: data.personalInfo?.portfolio ?? "",
      location: data.personalInfo?.location ?? "",
      summary: data.personalInfo?.summary ?? "",
    },
    education: data.education ?? [],
    experience: data.experience ?? [],
    skills: data.skills ?? [],
    projects: data.projects ?? [],
    certifications: data.certifications ?? [],
    achievements: data.achievements ?? [],
    languages: data.languages ?? [],
    publications: data.publications ?? [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }
}

function generatePlainText(data: BuilderData, templateId: string): string {
  const sections: string[] = []
  const info = data.personalInfo ?? {}
  const divider = templateId === "minimal" ? "" : "─".repeat(60)

  if (info.name) sections.push(info.name.toUpperCase())
  const contactParts = [info.email, info.phone, info.location, info.linkedin, info.github]
    .filter(Boolean)
  if (contactParts.length > 0) sections.push(contactParts.join(" | "))
  if (info.summary) {
    sections.push("")
    sections.push("PROFESSIONAL SUMMARY")
    sections.push(divider)
    sections.push(info.summary)
  }

  if (data.experience && data.experience.length > 0) {
    sections.push("")
    sections.push("EXPERIENCE")
    sections.push(divider)
    for (const exp of data.experience) {
      const dateRange = [exp.startDate, exp.endDate].filter(Boolean).join(" - ")
      sections.push(`${exp.position}${exp.company ? ` at ${exp.company}` : ""}`)
      if (dateRange) sections.push(dateRange)
      if (exp.location) sections.push(exp.location)
      if (exp.description) sections.push(exp.description)
      for (const h of exp.highlights) sections.push(`• ${h}`)
      sections.push("")
    }
  }

  if (data.education && data.education.length > 0) {
    sections.push("EDUCATION")
    sections.push(divider)
    for (const edu of data.education) {
      const degreeField = [edu.degree, edu.field].filter(Boolean).join(" in ")
      sections.push(`${degreeField}${edu.institution ? ` — ${edu.institution}` : ""}`)
      const dateRange = [edu.startDate, edu.endDate].filter(Boolean).join(" - ")
      if (dateRange) sections.push(dateRange)
      if (edu.gpa) sections.push(`GPA: ${edu.gpa}`)
      for (const h of edu.highlights) sections.push(`• ${h}`)
      sections.push("")
    }
  }

  if (data.skills && data.skills.length > 0) {
    sections.push("SKILLS")
    sections.push(divider)
    for (const cat of data.skills) {
      const skillNames = cat.skills.map((s) => s.name).join(", ")
      sections.push(`${cat.category}: ${skillNames}`)
    }
    sections.push("")
  }

  if (data.projects && data.projects.length > 0) {
    sections.push("PROJECTS")
    sections.push(divider)
    for (const proj of data.projects) {
      sections.push(proj.name)
      if (proj.description) sections.push(proj.description)
      if (proj.technologies.length > 0) sections.push(`Tech: ${proj.technologies.join(", ")}`)
      if (proj.url) sections.push(`URL: ${proj.url}`)
      if (proj.github) sections.push(`GitHub: ${proj.github}`)
      for (const h of proj.highlights) sections.push(`• ${h}`)
      sections.push("")
    }
  }

  if (data.certifications && data.certifications.length > 0) {
    sections.push("CERTIFICATIONS")
    sections.push(divider)
    for (const cert of data.certifications) {
      const parts = [cert.name, cert.issuer, cert.date].filter(Boolean).join(" — ")
      sections.push(`• ${parts}`)
    }
    sections.push("")
  }

  if (data.achievements && data.achievements.length > 0) {
    sections.push("ACHIEVEMENTS")
    sections.push(divider)
    for (const a of data.achievements) sections.push(`• ${a}`)
    sections.push("")
  }

  if (data.languages && data.languages.length > 0) {
    sections.push(`LANGUAGES: ${data.languages.join(", ")}`)
    sections.push("")
  }

  if (data.publications && data.publications.length > 0) {
    sections.push("PUBLICATIONS")
    sections.push(divider)
    for (const p of data.publications) sections.push(`• ${p}`)
  }

  return sections.join("\n").trim()
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json() as BuilderData

    if (!body.personalInfo?.name) {
      return NextResponse.json(
        { error: "personalInfo.name is required." },
        { status: 400 }
      )
    }

    const templateId = body.template ?? "modern"
    const formatted = formatResume(body)
    const plainText = generatePlainText(body, templateId)

    return NextResponse.json(
      {
        success: true,
        data: {
          resume: formatted,
          plainText,
          template: templateId,
        },
      },
      { status: 200 }
    )
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Internal server error"
    console.error("[/api/builder] POST Error:", message)
    return NextResponse.json(
      { error: "Failed to build resume. Please try again." },
      { status: 500 }
    )
  }
}

export async function GET() {
  return NextResponse.json(
    {
      success: true,
      data: {
        templates: TEMPLATES,
      },
    },
    { status: 200 }
  )
}
