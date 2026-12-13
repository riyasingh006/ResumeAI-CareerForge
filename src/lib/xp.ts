export const XP_REWARDS = {
  upload: 20,
  analysis: 15,
  analysis_high_score: 25,
  edit: 20,
  cover_letter: 10,
  interview: 20,
  skill_gap: 15,
  profile_update: 25,
  profile_completion: 25,
  certification: 10,
  analytics: 10,
  update: 5,
  login: 5,
  first_resume: 50,
  first_ats_above_90: 75,
} as const

export const LEVEL_THRESHOLDS = [
  { level: 1, min: 0, max: 99 },
  { level: 2, min: 100, max: 249 },
  { level: 3, min: 250, max: 499 },
  { level: 4, min: 500, max: 799 },
  { level: 5, min: 800, max: 1199 },
  { level: 6, min: 1200, max: 1699 },
  { level: 7, min: 1700, max: 2399 },
  { level: 8, min: 2400, max: Infinity },
] as const

export const LEVEL_TITLES: Record<number, string> = {
  1: "Newcomer",
  2: "Explorer",
  3: "Achiever",
  4: "Specialist",
  5: "Expert",
  6: "Master",
  7: "Champion",
  8: "Legend",
}

export function computeLevel(xp: number): number {
  for (const t of LEVEL_THRESHOLDS) {
    if (xp <= t.max) return t.level
  }
  return LEVEL_THRESHOLDS[LEVEL_THRESHOLDS.length - 1].level
}

export function getLevelThresholds(level: number): { min: number; max: number } {
  const t = LEVEL_THRESHOLDS.find((t) => t.level === level)
  if (!t) return { min: 0, max: 99 }
  return { min: t.min, max: t.max === Infinity ? t.min : t.max }
}

export function getLevelTitle(level: number): string {
  return LEVEL_TITLES[level] || "Legend"
}

export function getXpForNextLevel(level: number): number {
  const t = LEVEL_THRESHOLDS.find((t) => t.level === level)
  if (!t || t.max === Infinity) return 0
  return t.max - t.min + 1
}

export const BADGE_DEFINITIONS = {
  "first-upload": { name: "First Upload", icon: "upload", description: "Uploaded your first resume" },
  "first-analysis": { name: "First Analysis", icon: "analysis", description: "Completed your first ATS analysis" },
  "high-scorer": { name: "High Scorer", icon: "star", description: "Achieved an ATS score above 80" },
  "perfect-score": { name: "Perfect Score", icon: "trophy", description: "Achieved a perfect ATS score" },
  "streak-3": { name: "3-Day Streak", icon: "flame", description: "Active for 3 days in a row" },
  "streak-7": { name: "Week Warrior", icon: "flame", description: "Active for 7 days in a row" },
  "cover-letter": { name: "Cover Letter Pro", icon: "file", description: "Generated your first cover letter" },
  "interview-ready": { name: "Interview Ready", icon: "mic", description: "Completed your first interview practice" },
  "skill-explorer": { name: "Skill Explorer", icon: "target", description: "Analyzed your first skill gap" },
  "builder": { name: "Resume Builder", icon: "edit", description: "Used the resume builder" },
} as const
