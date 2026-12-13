import { NextRequest, NextResponse } from "next/server"
import { parseResume } from "@/lib/parsers/resume-parser"
import { generateInterviewQuestions } from "@/lib/ai/client"
import type { InterviewQuestion, ResumeData } from "@/types"

const VALID_CATEGORIES: InterviewQuestion["category"][] = [
  "technical",
  "hr",
  "behavioral",
  "coding",
  "resume-based",
]

const VALID_DIFFICULTIES = ["easy", "medium", "hard"]

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { category, count, difficulty, resumeText, jobDescription } = body as {
      category?: InterviewQuestion["category"]
      count?: number
      difficulty?: string
      resumeText?: string
      jobDescription?: string
    }

    if (category && !VALID_CATEGORIES.includes(category)) {
      return NextResponse.json(
        {
          error: `Invalid category '${category}'. Valid categories: ${VALID_CATEGORIES.join(", ")}.`,
        },
        { status: 400 }
      )
    }

    const selectedCategory: InterviewQuestion["category"] =
      category && VALID_CATEGORIES.includes(category) ? category : "technical"

    const questionCount = typeof count === "number"
      ? Math.min(Math.max(Math.floor(count), 1), 200)
      : 10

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

    const questions = await generateInterviewQuestions(
      resume ?? createEmptyResume(),
      selectedCategory,
      jobDescription,
      questionCount
    )

    const filtered = difficulty && VALID_DIFFICULTIES.includes(difficulty)
      ? questions.filter((q) => q.difficulty === difficulty)
      : questions

    const sliced = filtered.slice(0, questionCount)

    return NextResponse.json(
      {
        success: true,
        data: {
          category: selectedCategory,
          difficulty: difficulty ?? "all",
          count: sliced.length,
          questions: sliced,
        },
      },
      { status: 200 }
    )
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Internal server error"
    console.error("[/api/interview] Error:", message)
    return NextResponse.json(
      { error: "Failed to generate interview questions. Please try again." },
      { status: 500 }
    )
  }
}

export async function GET() {
  return NextResponse.json(
    {
      message: "Interview question generation endpoint",
      method: "POST",
      validCategories: VALID_CATEGORIES,
      validDifficulties: VALID_DIFFICULTIES,
      optionalFields: ["category", "count", "difficulty", "resumeText", "jobDescription"],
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
