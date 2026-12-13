export interface BadgeDefinition {
  id: string
  name: string
  description: string
  icon: string
  category: "upload" | "analysis" | "score" | "streak" | "level" | "profile" | "cover_letter" | "interview" | "skill_gap" | "legend"
  xpReward: number
}

export interface BadgeProgress {
  current: number
  required: number
}

export interface BadgeWithStatus extends BadgeDefinition {
  isUnlocked: boolean
  unlockedAt: string | null
  progress: BadgeProgress
}

export interface BadgeContext {
  uploadCount: number
  analysisCount: number
  coverLetterCount: number
  interviewCount: number
  skillGapCount: number
  editCount: number
  atsScore: number | null
  level: number
  streak: number
  profileCompletion: number
}

export const BADGES: BadgeDefinition[] = [
  { id: "first-upload", name: "First Upload", description: "Uploaded your first resume", icon: "📄", category: "upload", xpReward: 10 },
  { id: "consistent-optimizer", name: "Consistent Optimizer", description: "Complete ATS analysis on 5 resumes", icon: "🔥", category: "analysis", xpReward: 25 },
  { id: "sharpshooter", name: "Sharpshooter", description: "Achieve an ATS score above 90%", icon: "🎯", category: "score", xpReward: 30 },
  { id: "speed-coder", name: "Speed Coder", description: "Upload 10 resumes", icon: "⚡", category: "upload", xpReward: 20 },
  { id: "champion", name: "Champion", description: "Reach Level 5", icon: "🏆", category: "level", xpReward: 50 },
  { id: "bookworm", name: "Bookworm", description: "Complete all Resume Builder sections", icon: "📚", category: "profile", xpReward: 15 },
  { id: "diamond", name: "Diamond", description: "Maintain a 30-day streak", icon: "💎", category: "streak", xpReward: 75 },
  { id: "ats-expert", name: "ATS Expert", description: "Complete 25 ATS analyses", icon: "🚀", category: "analysis", xpReward: 40 },
  { id: "resume-master", name: "Resume Master", description: "Upload 20 resumes", icon: "📝", category: "upload", xpReward: 30 },
  { id: "job-ready", name: "Job Ready", description: "Generate 10 cover letters", icon: "💼", category: "cover_letter", xpReward: 25 },
  { id: "interview-pro", name: "Interview Pro", description: "Complete 20 interview prep sessions", icon: "🎤", category: "interview", xpReward: 35 },
  { id: "skill-builder", name: "Skill Builder", description: "Complete 5 skill gap analyses", icon: "🎓", category: "skill_gap", xpReward: 20 },
  { id: "legend", name: "Legend", description: "Unlock every other badge", icon: "👑", category: "legend", xpReward: 100 },
]

export function getBadgeProgress(badgeId: string, ctx: BadgeContext): BadgeProgress {
  switch (badgeId) {
    case "first-upload": return { current: Math.min(ctx.uploadCount, 1), required: 1 }
    case "consistent-optimizer": return { current: Math.min(ctx.analysisCount, 5), required: 5 }
    case "sharpshooter": return { current: ctx.atsScore !== null && ctx.atsScore >= 90 ? 1 : 0, required: 1 }
    case "speed-coder": return { current: Math.min(ctx.uploadCount, 10), required: 10 }
    case "champion": return { current: Math.min(ctx.level, 5), required: 5 }
    case "bookworm": return { current: Math.min(ctx.profileCompletion, 100), required: 100 }
    case "diamond": return { current: Math.min(ctx.streak, 30), required: 30 }
    case "ats-expert": return { current: Math.min(ctx.analysisCount, 25), required: 25 }
    case "resume-master": return { current: Math.min(ctx.uploadCount, 20), required: 20 }
    case "job-ready": return { current: Math.min(ctx.coverLetterCount, 10), required: 10 }
    case "interview-pro": return { current: Math.min(ctx.interviewCount, 20), required: 20 }
    case "skill-builder": return { current: Math.min(ctx.skillGapCount, 5), required: 5 }
    default: return { current: 0, required: 1 }
  }
}

export function computeAllBadges(ctx: BadgeContext, unlockedIds: string[], unlockDates: Record<string, string>): BadgeWithStatus[] {
  const unlocked = new Set(unlockedIds)
  const allOtherUnlocked = BADGES.filter(b => b.id !== "legend").every(b => unlocked.has(b.id))

  return BADGES.map((badge) => {
    const progress = getBadgeProgress(badge.id, ctx)
    const legendExtra = badge.id === "legend" ? { current: allOtherUnlocked ? 1 : 0, required: 1 } : null
    return {
      ...badge,
      isUnlocked: unlocked.has(badge.id),
      unlockedAt: unlockDates[badge.id] || null,
      progress: legendExtra || progress,
    }
  })
}

export function findNewlyUnlocked(ctx: BadgeContext, unlockedIds: string[]): string[] {
  const unlocked = new Set(unlockedIds)
  const newly: string[] = []

  for (const badge of BADGES) {
    if (badge.id === "legend") continue
    if (unlocked.has(badge.id)) continue
    const progress = getBadgeProgress(badge.id, ctx)
    if (progress.current >= progress.required) {
      newly.push(badge.id)
    }
  }

  const afterNew = new Set([...unlockedIds, ...newly])
  const allOtherUnlocked = BADGES.filter(b => b.id !== "legend").every(b => afterNew.has(b.id))
  if (allOtherUnlocked && !unlocked.has("legend") && !newly.includes("legend")) {
    newly.push("legend")
  }

  return newly
}
