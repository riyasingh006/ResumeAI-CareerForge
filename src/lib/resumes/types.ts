import type { ATSScore, JobMatch } from "@/types"

export interface ResumeLatestAnalysis {
  analysisId: string
  overallScore: number
  createdAt: string
}

export interface ResumeListItem {
  id: string
  fileName: string | null
  createdAt: string
  updatedAt: string
  isPublic: boolean
  shareToken: string | null
  latestAnalysis: ResumeLatestAnalysis | null
}

export interface LatestAnalysisPayload {
  analysisId: string
  createdAt: string
  atsScore: ATSScore
  jobMatch: JobMatch | null
}
