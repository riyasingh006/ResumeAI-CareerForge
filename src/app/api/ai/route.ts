import { NextRequest, NextResponse } from "next/server"
import { parseResume } from "@/lib/parsers/resume-parser"
import { analyzeResume, checkGrammar, analyzeSkillGap } from "@/lib/ai/client"
import type { ResumeData } from "@/types"

type AIRequestType = "summary" | "grammar" | "suggestions" | "skill-gap"

interface AIRequestBody {
  type?: AIRequestType
  data?: {
    resumeText?: string
    targetRole?: string
  }
}

function parseAndValidate(body: AIRequestBody): { resume: ResumeData; targetRole?: string } {
  const { resumeText, targetRole } = body.data ?? {}

  if (!resumeText || typeof resumeText !== "string" || resumeText.trim().length === 0) {
    throw Object.assign(new Error("data.resumeText is required."), { status: 400 })
  }

  if (resumeText.length > 50_000) {
    throw Object.assign(new Error("resumeText exceeds maximum length of 50,000 characters."), { status: 400 })
  }

  const resume = parseResume(resumeText)
  return { resume, targetRole }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json() as AIRequestBody

    if (!body.type) {
      return NextResponse.json(
        { error: "type is required. Valid types: summary, grammar, suggestions, skill-gap." },
        { status: 400 }
      )
    }

    const validTypes: AIRequestType[] = ["summary", "grammar", "suggestions", "skill-gap"]
    if (!validTypes.includes(body.type)) {
      return NextResponse.json(
        { error: `Invalid type '${body.type}'. Valid types: ${validTypes.join(", ")}.` },
        { status: 400 }
      )
    }

    const { resume, targetRole } = parseAndValidate(body)

    switch (body.type) {
      case "summary": {
        const atsScore = await analyzeResume(resume)
        return NextResponse.json(
          {
            success: true,
            data: {
              summary: atsScore.aiAnalysis,
              overall: atsScore.overall,
            },
          },
          { status: 200 }
        )
      }

      case "grammar": {
        const grammarResult = await checkGrammar(resume)
        return NextResponse.json(
          {
            success: true,
            data: grammarResult,
          },
          { status: 200 }
        )
      }

      case "suggestions": {
        const atsScore = await analyzeResume(resume)
        return NextResponse.json(
          {
            success: true,
            data: {
              suggestions: atsScore.suggestions,
              missingKeywords: atsScore.missingKeywords,
              missingSkills: atsScore.missingSkills,
              categories: atsScore.categories,
            },
          },
          { status: 200 }
        )
      }

      case "skill-gap": {
        if (!targetRole || typeof targetRole !== "string" || targetRole.trim().length === 0) {
          return NextResponse.json(
            { error: "data.targetRole is required for skill-gap analysis." },
            { status: 400 }
          )
        }

        const skillGap = await analyzeSkillGap(resume, targetRole)
        return NextResponse.json(
          {
            success: true,
            data: skillGap,
          },
          { status: 200 }
        )
      }

      default:
        return NextResponse.json(
          { error: "Unhandled request type." },
          { status: 400 }
        )
    }
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Internal server error"
    const status = (error as { status?: number }).status ?? 500
    console.error("[/api/ai] Error:", message)
    return NextResponse.json(
      { error: message || "Failed to process AI request. Please try again." },
      { status }
    )
  }
}

export async function GET() {
  return NextResponse.json(
    {
      message: "AI endpoint",
      supportedTypes: ["summary", "grammar", "suggestions", "skill-gap"],
      method: "POST",
    },
    { status: 200 }
  )
}
