import OpenAI from "openai"
import type { ATSScore, JobMatch, ResumeData } from "@/types"
import { analyzeResume as analyzeDeterministic, matchJobDescription as matchDeterministic } from "./index"
import { cosineSim } from "./embeddings"

let openai: OpenAI | null = null

function getClient(): OpenAI | null {
  const apiKey = process.env.OPENAI_API_KEY
  if (!apiKey) return null
  if (!openai) {
    openai = new OpenAI({ apiKey })
  }
  return openai
}

export function hasAI(): boolean {
  return Boolean(process.env.OPENAI_API_KEY || process.env.GEMINI_API_KEY)
}

function parseJSON<T>(text: string): T | null {
  try {
    const cleaned = text
      .replace(/```json\n?/g, "")
      .replace(/```\n?/g, "")
      .replace(/^```(?:json)?/gm, "")
      .trim()
    const start = cleaned.indexOf("{")
    const end = cleaned.lastIndexOf("}")
    if (start === -1 || end === -1) return null
    return JSON.parse(cleaned.slice(start, end + 1)) as T
  } catch {
    return null
  }
}

async function callAI(prompt: string, options?: { temperature?: number; maxTokens?: number }): Promise<string | null> {
  const client = getClient()
  if (!client) return null
  try {
    const response = await client.chat.completions.create({
      model: "gpt-4o",
      messages: [{ role: "user", content: prompt }],
      temperature: options?.temperature ?? 0.3,
      max_tokens: options?.maxTokens ?? 3000,
    })
    return response.choices[0]?.message?.content ?? null
  } catch {
    return null
  }
}

async function getEmbeddings(texts: string[]): Promise<number[][] | null> {
  const client = getClient()
  if (!client) return null
  try {
    const response = await client.embeddings.create({
      model: "text-embedding-3-small",
      input: texts.map((t) => t.slice(0, 8000)),
    })
    return response.data.map((d) => d.embedding)
  } catch {
    return null
  }
}

export async function semanticSimilarity(resumeText: string, jobDescription: string): Promise<number | null> {
  const resumeChunks = chunkText(resumeText)
  const vectors = await getEmbeddings([...resumeChunks, jobDescription.slice(0, 8000)])
  if (!vectors || vectors.length < 2) return null
  const jdVector = vectors[vectors.length - 1]
  const resumeVectors = vectors.slice(0, vectors.length - 1)
  const sims = resumeVectors.map((v) => cosineSim(v, jdVector))
  const maxSim = Math.max(...sims)
  const avgSim = sims.reduce((a, b) => a + b, 0) / sims.length
  return Math.round((0.6 * maxSim + 0.4 * avgSim) * 100)
}

function chunkText(text: string, size = 2000): string[] {
  const chunks: string[] = []
  let i = 0
  while (i < text.length) {
    let end = Math.min(i + size, text.length)
    if (end < text.length) {
      const nextNewline = text.indexOf("\n", end)
      if (nextNewline !== -1 && nextNewline - end < 200) end = nextNewline
    }
    chunks.push(text.slice(i, end))
    i = end
  }
  return chunks
}

interface AIResumeEnrichment {
  professionalSummary?: string
  strengths?: string[]
  weaknesses?: string[]
  grammarSuggestions?: string[]
  formattingSuggestions?: string[]
  achievementSuggestions?: string[]
  projectSuggestions?: string[]
  certificationSuggestions?: string[]
  internshipSuggestions?: string[]
  missingKeywords?: string[]
  missingSkills?: string[]
  suggestions?: string[]
}

interface AIJobEnrichment {
  missingKeywords?: string[]
  missingSkills?: string[]
  suggestions?: string[]
  improvementPlan?: string[]
}

const RESUME_PROMPT = `You are an expert ATS resume analyst. Analyze the resume text and return STRICT JSON (no markdown) with this schema:
{
  "professionalSummary": "2-3 sentence professional summary of the candidate",
  "strengths": ["top 4 strengths with specifics"],
  "weaknesses": ["top 4 weaknesses tied to the actual resume"],
  "grammarSuggestions": ["specific grammar/style fixes"],
  "formattingSuggestions": ["specific formatting fixes"],
  "achievementSuggestions": ["specific ways to quantify achievements"],
  "projectSuggestions": ["specific project improvements"],
  "certificationSuggestions": ["specific certifications relevant to the candidate's domain"],
  "internshipSuggestions": ["specific internship advice"],
  "missingKeywords": ["keywords missing from resume for the target role"],
  "missingSkills": ["skills missing from resume for the target role"],
  "suggestions": ["5 actionable, specific, personalized recommendations, never generic"]
}
Base every suggestion on actual resume content. Never invent facts about the candidate.`

const JOB_MATCH_PROMPT = `You are an expert ATS job-matching analyst. Compare the candidate resume against the job description and return STRICT JSON (no markdown) with this schema:
{
  "missingKeywords": ["job description keywords absent from the resume"],
  "missingSkills": ["job description skills absent from the resume"],
  "suggestions": ["4 specific personalized improvements for this specific job"],
  "improvementPlan": ["4 step-by-step plan items"]
}
Only list skills/keywords that genuinely appear in the job description. Be specific and concrete. Note: you must NOT output any numeric scores — the match percentage is computed deterministically by the system.`

export async function enrichResume(resume: ResumeData, jobDescription?: string): Promise<{ score?: ATSScore; match?: JobMatch } | null> {
  if (!hasAI()) return null
  const baseScore = analyzeDeterministic(resume, jobDescription)
  const prompt = `${RESUME_PROMPT}\n\nJOB DESCRIPTION (optional):\n${jobDescription ?? "none provided"}\n\nRESUME:\n${resume.rawText.slice(0, 12000)}`
  const response = await callAI(prompt, { temperature: 0.3, maxTokens: 2000 })
  const parsed = response ? parseJSON<AIResumeEnrichment>(response) : null

  let match: JobMatch | undefined
  if (jobDescription) {
    const baseMatch = matchDeterministic(resume, jobDescription)
    const matchPrompt = `${JOB_MATCH_PROMPT}\n\nJOB DESCRIPTION:\n${jobDescription.slice(0, 8000)}\n\nRESUME:\n${resume.rawText.slice(0, 12000)}`
    const matchResponse = await callAI(matchPrompt, { temperature: 0.2, maxTokens: 1500 })
    const matchParsed = matchResponse ? parseJSON<AIJobEnrichment>(matchResponse) : null
    if (matchParsed) {
      match = {
        ...baseMatch,
        missingKeywords: matchParsed.missingKeywords ?? baseMatch.missingKeywords,
        missingSkills: matchParsed.missingSkills ?? baseMatch.missingSkills,
        suggestions: matchParsed.suggestions ?? baseMatch.suggestions,
        improvementPlan: matchParsed.improvementPlan ?? baseMatch.improvementPlan,
      }
    }
  }

  const score: ATSScore = {
    ...baseScore,
    missingKeywords: parsed?.missingKeywords ?? baseScore.missingKeywords,
    missingSkills: parsed?.missingSkills ?? baseScore.missingSkills,
    suggestions: parsed?.suggestions ?? baseScore.suggestions,
    aiAnalysis: {
      professionalSummary: parsed?.professionalSummary ?? baseScore.aiAnalysis.professionalSummary,
      strengths: parsed?.strengths ?? baseScore.aiAnalysis.strengths,
      weaknesses: parsed?.weaknesses ?? baseScore.aiAnalysis.weaknesses,
      grammarSuggestions: parsed?.grammarSuggestions ?? baseScore.aiAnalysis.grammarSuggestions,
      formattingSuggestions: parsed?.formattingSuggestions ?? baseScore.aiAnalysis.formattingSuggestions,
      achievementSuggestions: parsed?.achievementSuggestions ?? baseScore.aiAnalysis.achievementSuggestions,
      projectSuggestions: parsed?.projectSuggestions ?? baseScore.aiAnalysis.projectSuggestions,
      certificationSuggestions: parsed?.certificationSuggestions ?? baseScore.aiAnalysis.certificationSuggestions,
      internshipSuggestions: parsed?.internshipSuggestions ?? baseScore.aiAnalysis.internshipSuggestions,
      salaryEstimate: baseScore.aiAnalysis.salaryEstimate,
      interviewReadinessScore: baseScore.aiAnalysis.interviewReadinessScore,
      hiringProbability: baseScore.aiAnalysis.hiringProbability,
      resumeRanking: baseScore.aiAnalysis.resumeRanking,
      recruiterImpression: baseScore.aiAnalysis.recruiterImpression,
      resumeQuality: baseScore.overall,
    },
  }

  return { score, match }
}
