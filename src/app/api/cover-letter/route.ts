import { NextRequest, NextResponse } from "next/server"
import { parseResume } from "@/lib/parsers/resume-parser"
import { generateCoverLetter } from "@/lib/ai/client"
import type { CoverLetterType, ResumeData } from "@/types"

const VALID_TYPES: CoverLetterType[] = [
  "professional",
  "internship",
  "sde",
  "ai-engineer",
  "data-scientist",
]

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { type, jobTitle, company, resumeText, tone, jobDescription } = body as {
      type?: CoverLetterType
      jobTitle?: string
      company?: string
      resumeText?: string
      tone?: string
      jobDescription?: string
    }

    if (!jobTitle || typeof jobTitle !== "string" || jobTitle.trim().length === 0) {
      return NextResponse.json(
        { error: "jobTitle is required and must be a non-empty string." },
        { status: 400 }
      )
    }

    if (!company || typeof company !== "string" || company.trim().length === 0) {
      return NextResponse.json(
        { error: "company is required and must be a non-empty string." },
        { status: 400 }
      )
    }

    const coverLetterType: CoverLetterType =
      type && VALID_TYPES.includes(type) ? type : "professional"

    let resume: ResumeData | undefined
    if (resumeText && typeof resumeText === "string" && resumeText.trim().length > 0) {
      if (resumeText.length > 50_000) {
        return NextResponse.json(
          { error: "resumeText exceeds maximum length of 50,000 characters." },
          { status: 400 }
        )
      }
      resume = parseResume(resumeText)
    }

    const description = (typeof jobDescription === "string" && jobDescription.trim().length > 0)
      ? jobDescription
      : `${jobTitle} position at ${company}`

    const result = await generateCoverLetter(
      resume ?? createEmptyResume(),
      jobTitle.trim(),
      company.trim(),
      description,
      coverLetterType
    )

    return NextResponse.json(
      {
        success: true,
        data: {
          ...result,
          tone: tone ?? "professional",
        },
      },
      { status: 200 }
    )
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Internal server error"
    console.error("[/api/cover-letter] Error:", message)
    return NextResponse.json(
      { error: "Failed to generate cover letter. Please try again." },
      { status: 500 }
    )
  }
}

export async function GET() {
  return NextResponse.json(
    {
      message: "Cover letter generation endpoint",
      method: "POST",
      requiredFields: ["jobTitle", "company"],
      optionalFields: ["type", "resumeText", "tone", "jobDescription"],
      validTypes: VALID_TYPES,
    },
    { status: 200 }
  )
}

function createEmptyResume(): ResumeData {
  return {
    id: "",
    fileName: "unknown",
    rawText: "",
    personalInfo: {
      name: "",
      email: "",
      phone: "",
      linkedin: "",
      github: "",
      portfolio: "",
      location: "",
      summary: "",
    },
    education: [],
    experience: [],
    skills: [],
    projects: [],
    certifications: [],
    achievements: [],
    languages: [],
    publications: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }
}
