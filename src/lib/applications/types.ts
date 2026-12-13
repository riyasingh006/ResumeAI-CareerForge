export const APPLICATION_STATUSES = [
  "applied",
  "assessment",
  "interview",
  "offer",
  "rejected",
  "withdrawn",
] as const

export type ApplicationStatus = (typeof APPLICATION_STATUSES)[number]

export const APPLICATION_STATUS_LABELS: Record<ApplicationStatus, string> = {
  applied: "Applied",
  assessment: "Assessment",
  interview: "Interview",
  offer: "Offer",
  rejected: "Rejected",
  withdrawn: "Withdrawn",
}

export interface JobApplicationRecord {
  id: string
  companyName: string
  jobRole: string
  /** Calendar date in YYYY-MM-DD form (timezone-independent). */
  applicationDate: string
  location: string | null
  jobUrl: string | null
  currentStatus: ApplicationStatus
  notes: string | null
  createdAt: string
  updatedAt: string
  /** True when the application ever reached the Interview stage. */
  reachedInterview: boolean
}

export interface JobApplicationInput {
  companyName: string
  jobRole: string
  applicationDate: string
  location: string | null
  jobUrl: string | null
  currentStatus: ApplicationStatus
  notes: string | null
}

export interface ApplicationStatusHistoryEntry {
  id: string
  applicationId: string
  previousStatus: ApplicationStatus | null
  newStatus: ApplicationStatus
  changedAt: string
}
