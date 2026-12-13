import type { ResumeData, ATSScore, JobMatch } from "@/types"
import {
  analyzeResume as runAtsAnalysis,
  matchJobDescription as runJobMatch,
} from "@/lib/ats"

// Main scoring entry point. Delegates to the dynamic ATS engine that
// computes every category from the actual resume content.

export async function calculateATSScore(
  resume: ResumeData,
  jobDescription?: string
): Promise<ATSScore> {
  return runAtsAnalysis(resume, jobDescription)
}

export async function calculateJobMatch(
  resume: ResumeData,
  jobDescription: string
): Promise<JobMatch> {
  return runJobMatch(resume, jobDescription)
}
