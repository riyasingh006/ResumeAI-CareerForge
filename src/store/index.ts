import { create } from "zustand"
import { persist } from "zustand/middleware"
import type { ResumeData, ATSScore, DashboardStats, UserSettings, Notification, JobMatch } from "@/types"
import { computeLevel, getLevelThresholds, getLevelTitle, XP_REWARDS } from "@/lib/xp"
import { BADGES, findNewlyUnlocked, getBadgeProgress, computeAllBadges } from "@/lib/badges"
import type { BadgeWithStatus, BadgeContext } from "@/lib/badges"

interface User {
  id: string
  name: string
  email: string
  avatar: string
  plan: "free" | "pro" | "enterprise"
  username: string
  bio: string
  phone: string
  location: string
}

interface ActivityRecord {
  type: "upload" | "edit" | "analysis" | "interview" | "cover_letter" | "profile_update" | "skill_gap" | "analytics" | "login"
  timestamp: string
  xpEarned: number
}

interface Gamification {
  xp: number
  streak: number
  highestStreak: number
  lastActive: string
  badges: string[]
  badgeUnlockDates: Record<string, string>
  level: number
  weeklyGoal: number
  dailyTasksCompleted: number
  activityHistory: ActivityRecord[]
  weeklyResetDate: string
}

interface AppState {
  resumes: ResumeData[]
  currentResume: ResumeData | null
  atsScore: ATSScore | null
  jobMatch: JobMatch | null
  dashboardStats: DashboardStats
  settings: UserSettings
  notifications: Notification[]
  isAnalyzing: boolean
  isUploading: boolean
  theme: "light" | "dark" | "system"

  user: User | null
  isAuthenticated: boolean
  gamification: Gamification
  recommendationOverrides: Record<string, "completed" | "dismissed">
  showLevelUpModal: boolean
  levelUpInfo: { newLevel: number; title: string } | null

  setCurrentResume: (resume: ResumeData | null) => void
  setATSScore: (score: ATSScore | null) => void
  setJobMatch: (match: JobMatch | null) => void
  addResume: (resume: ResumeData) => void
  removeResume: (id: string) => void
  renameResume: (id: string, newFileName: string) => void
  setIsAnalyzing: (v: boolean) => void
  setIsUploading: (v: boolean) => void
  updateSettings: (settings: Partial<UserSettings>) => void
  addNotification: (notification: Omit<Notification, "id" | "createdAt">) => void
  markNotificationRead: (id: string) => void
  setTheme: (theme: "light" | "dark" | "system") => void
  login: (user: User) => void
  logout: () => void
  updateUser: (updates: Partial<User>) => void
  addXP: (amount: number) => void
  completeDailyTask: () => void
  recordActivity: (type: ActivityRecord["type"], xpEarned?: number) => void
  computeProfileCompletion: () => number
  computeInterviewReadiness: () => number
  getStreakDays: () => boolean[]
  getWeeklyProgress: () => { completed: number; total: number; daysLeft: number }
  getATSStats: () => { latest: number; average: number; highest: number; lowest: number }
  getXPProgress: () => { current: number; needed: number; percentage: number }
  getLevelInfo: () => { level: number; title: string; xpInLevel: number; xpForLevel: number; percentage: number }
  setRecommendationOverride: (id: string, status: "completed" | "dismissed") => void
  clearRecommendationOverride: (id: string) => void
  dismissLevelUpModal: () => void
  getAllBadges: () => BadgeWithStatus[]
}

function isSameDay(d1: Date, d2: Date): boolean {
  return d1.getFullYear() === d2.getFullYear() && d1.getMonth() === d2.getMonth() && d1.getDate() === d2.getDate()
}

function isYesterday(d: Date): boolean {
  const yesterday = new Date()
  yesterday.setDate(yesterday.getDate() - 1)
  return isSameDay(d, yesterday)
}

function getWeekStart(): Date {
  const now = new Date()
  const day = now.getDay()
  const diff = now.getDate() - day + (day === 0 ? -6 : 1)
  const weekStart = new Date(now)
  weekStart.setDate(diff)
  weekStart.setHours(0, 0, 0, 0)
  return weekStart
}

function safeHistory(gamification: Gamification | undefined | null): ActivityRecord[] {
  if (!gamification) return []
  return Array.isArray(gamification.activityHistory) ? gamification.activityHistory : []
}

function computeStreak(history: ActivityRecord[]): number {
  if (!Array.isArray(history) || history.length === 0) return 0
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const sortedDates = [...new Set(
    history.map(h => {
      const d = new Date(h.timestamp)
      d.setHours(0, 0, 0, 0)
      return d.getTime()
    })
  )].sort((a, b) => b - a)

  if (sortedDates.length === 0) return 0
  const latestDate = new Date(sortedDates[0])
  if (!isSameDay(latestDate, today) && !isYesterday(latestDate)) return 0

  let streak = 1
  for (let i = 0; i < sortedDates.length - 1; i++) {
    const curr = new Date(sortedDates[i])
    const prev = new Date(sortedDates[i + 1])
    const diffMs = curr.getTime() - prev.getTime()
    const diffDays = diffMs / (1000 * 60 * 60 * 24)
    if (diffDays === 1) {
      streak++
    } else {
      break
    }
  }
  return streak
}

function computeWeeklyTasks(history: ActivityRecord[]): number {
  if (!Array.isArray(history) || history.length === 0) return 0
  const weekStart = getWeekStart()
  return history.filter(h => new Date(h.timestamp) >= weekStart).length
}

function buildBadgeContext(state: AppState, history: ActivityRecord[], xp: number, level: number, streak: number): BadgeContext {
  return {
    uploadCount: history.filter(h => h.type === "upload").length,
    analysisCount: history.filter(h => h.type === "analysis").length,
    coverLetterCount: history.filter(h => h.type === "cover_letter").length,
    interviewCount: history.filter(h => h.type === "interview").length,
    skillGapCount: history.filter(h => h.type === "skill_gap").length,
    editCount: history.filter(h => h.type === "edit").length,
    atsScore: state.atsScore?.overall ?? null,
    level,
    streak,
    profileCompletion: computeProfileCompletion(state),
  }
}

function computeProfileCompletion(state: AppState): number {
  try {
    const fields = [
      !!state.user?.avatar,
      !!state.user?.name,
      !!state.user?.email,
      !!state.user?.phone,
      (state.currentResume?.experience?.length ?? 0) > 0,
      (state.currentResume?.education?.length ?? 0) > 0,
      (state.currentResume?.projects?.length ?? 0) > 0,
      (state.currentResume?.skills?.length ?? 0) > 0,
      (state.currentResume?.certifications?.length ?? 0) > 0,
      (state.resumes?.length ?? 0) > 0,
      !!state.currentResume?.personalInfo?.linkedin,
      !!state.currentResume?.personalInfo?.portfolio,
    ]
    const filled = fields.filter(Boolean).length
    return Math.round((filled / fields.length) * 100)
  } catch {
    return 0
  }
}

const DEFAULT_GAMIFICATION: Gamification = {
  xp: 0,
  streak: 0,
  highestStreak: 0,
  lastActive: new Date().toISOString(),
  badges: [],
  badgeUnlockDates: {},
  level: 1,
  weeklyGoal: 5,
  dailyTasksCompleted: 0,
  activityHistory: [],
  weeklyResetDate: getWeekStart().toISOString(),
}

const DEFAULT_DASHBOARD_STATS: DashboardStats = {
  totalResumes: 0,
  averageATS: 0,
  interviewReadiness: 0,
  profileCompletion: 0,
  recentAnalyses: [],
  topSkills: [],
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      resumes: [],
      currentResume: null,
      atsScore: null,
      jobMatch: null,
      dashboardStats: DEFAULT_DASHBOARD_STATS,
      settings: {
        theme: "system",
        language: "en",
        emailNotifications: true,
        atsScoreAlerts: true,
        weeklyDigest: true,
        profileVisibility: "public",
        resumeSharing: true,
        apiKeys: {},
      },
      notifications: [],
      isAnalyzing: false,
      isUploading: false,
      theme: "system",

      user: null,
      isAuthenticated: false,
      gamification: { ...DEFAULT_GAMIFICATION },
      recommendationOverrides: {},
      showLevelUpModal: false,
      levelUpInfo: null,

      setCurrentResume: (resume) => set({ currentResume: resume }),
      setATSScore: (score) => set({ atsScore: score }),
      setJobMatch: (match) => set({ jobMatch: match }),
      addResume: (resume) =>
        set((state) => ({
          resumes: [resume, ...state.resumes],
          dashboardStats: {
            ...state.dashboardStats,
            totalResumes: state.resumes.length + 1,
          },
        })),
      removeResume: (id) =>
        set((state) => ({
          resumes: state.resumes.filter((r) => r.id !== id),
          dashboardStats: {
            ...state.dashboardStats,
            totalResumes: Math.max(0, state.resumes.length - 1),
          },
        })),
      renameResume: (id, newFileName) =>
        set((state) => ({
          resumes: state.resumes.map((r) =>
            r.id === id ? { ...r, fileName: newFileName, updatedAt: new Date().toISOString() } : r
          ),
          currentResume: state.currentResume?.id === id
            ? { ...state.currentResume, fileName: newFileName, updatedAt: new Date().toISOString() }
            : state.currentResume,
        })),
      setIsAnalyzing: (v) => set({ isAnalyzing: v }),
      setIsUploading: (v) => set({ isUploading: v }),
      updateSettings: (newSettings) =>
        set((state) => ({
          settings: { ...state.settings, ...newSettings },
        })),
      addNotification: (notification) =>
        set((state) => ({
          notifications: [
            {
              ...notification,
              id: Math.random().toString(36).substring(2),
              createdAt: new Date().toISOString(),
            },
            ...state.notifications,
          ],
        })),
      markNotificationRead: (id) =>
        set((state) => ({
          notifications: state.notifications.map((n) =>
            n.id === id ? { ...n, read: true } : n
          ),
        })),
      setTheme: (theme) => set({ theme }),

      login: (user) =>
        set((state) => {
          const now = new Date().toISOString()
          const history = safeHistory(state.gamification)
          const xpEarned = XP_REWARDS.login
          const newXP = (state.gamification.xp || 0) + xpEarned
          const newLevel = computeLevel(newXP)
          const newHistory = [...history, { type: "login" as const, timestamp: now, xpEarned }]
          const newStreak = computeStreak(newHistory)
          const switchingUsers = !!state.user && state.user.id !== user.id
          return {
            user,
            isAuthenticated: true,
            ...(switchingUsers
              ? { currentResume: null, atsScore: null, jobMatch: null }
              : {}),
            gamification: {
              ...DEFAULT_GAMIFICATION,
              ...state.gamification,
              xp: newXP,
              level: newLevel,
              highestStreak: Math.max(state.gamification.highestStreak || 0, newStreak),
              streak: newStreak,
              lastActive: now,
              activityHistory: newHistory,
            },
          }
        }),

      logout: () =>
        set({
          user: null,
          isAuthenticated: false,
          currentResume: null,
          atsScore: null,
          jobMatch: null,
        }),

      updateUser: (updates) =>
        set((state) => ({
          user: state.user ? { ...state.user, ...updates } : null,
        })),

      addXP: (amount) =>
        set((state) => {
          const gam = { ...DEFAULT_GAMIFICATION, ...state.gamification }
          const history = safeHistory(gam)
          const now = new Date().toISOString()
          let newXP = gam.xp + amount
          const prevLevel = gam.level
          let newLevel = computeLevel(newXP)
          const newBadges = [...(Array.isArray(gam.badges) ? gam.badges : [])]
          const newUnlockDates = { ...(gam.badgeUnlockDates || {}) }

          if (newLevel > prevLevel) {
            for (let l = prevLevel + 1; l <= newLevel; l++) {
              if (!newBadges.includes(`level-${l}`)) {
                newBadges.push(`level-${l}`)
              }
            }
          }

          const badgeCtx = buildBadgeContext(state, history, newXP, newLevel, gam.streak)
          const newlyUnlocked = findNewlyUnlocked(badgeCtx, newBadges)
          for (const id of newlyUnlocked) {
            if (!newBadges.includes(id)) {
              newBadges.push(id)
              newUnlockDates[id] = now
              const badge = BADGES.find(b => b.id === id)
              if (badge) newXP += badge.xpReward
            }
          }

          newLevel = computeLevel(newXP)

          return {
            gamification: {
              ...gam,
              xp: newXP,
              level: newLevel,
              badges: newBadges,
              badgeUnlockDates: newUnlockDates,
              lastActive: now,
            },
            ...(newLevel > prevLevel ? {
              showLevelUpModal: true,
              levelUpInfo: { newLevel, title: getLevelTitle(newLevel) },
            } : {}),
          }
        }),

      completeDailyTask: () =>
        set((state) => {
          const gam = { ...DEFAULT_GAMIFICATION, ...state.gamification }
          const now = new Date()
          const weekStart = getWeekStart()
          const lastReset = new Date(gam.weeklyResetDate)
          let tasksCompleted = gam.dailyTasksCompleted
          if (lastReset < weekStart) {
            tasksCompleted = 0
          }
          return {
            gamification: {
              ...gam,
              dailyTasksCompleted: tasksCompleted + 1,
              weeklyResetDate: weekStart.toISOString(),
              lastActive: now.toISOString(),
            },
          }
        }),

      recordActivity: (type, xpEarned) =>
        set((state) => {
          const gam = { ...DEFAULT_GAMIFICATION, ...state.gamification }
          const history = safeHistory(gam)
          const now = new Date().toISOString()
          const earnedXp = xpEarned ?? XP_REWARDS[type] ?? 0
          const newHistory = [...history, { type, timestamp: now, xpEarned: earnedXp }]
          const newStreak = computeStreak(newHistory)
          const weekStart = getWeekStart()
          const weeklyTasks = computeWeeklyTasks(newHistory)

          let newXP = gam.xp + earnedXp
          const prevLevel = gam.level
          let newLevel = computeLevel(newXP)
          const existingBadges = Array.isArray(gam.badges) ? gam.badges : []
          const newBadges = [...existingBadges]
          const newUnlockDates = { ...(gam.badgeUnlockDates || {}) }

          const badgeCtx = buildBadgeContext(state, newHistory, newXP, newLevel, newStreak)
          const newlyUnlocked = findNewlyUnlocked(badgeCtx, newBadges)
          for (const id of newlyUnlocked) {
            if (!newBadges.includes(id)) {
              newBadges.push(id)
              newUnlockDates[id] = now
              const badge = BADGES.find(b => b.id === id)
              if (badge) newXP += badge.xpReward
            }
          }

          newLevel = computeLevel(newXP)

          if (newLevel > prevLevel) {
            for (let l = prevLevel + 1; l <= newLevel; l++) {
              if (!newBadges.includes(`level-${l}`)) {
                newBadges.push(`level-${l}`)
              }
            }
          }

          return {
            gamification: {
              ...gam,
              xp: newXP,
              level: newLevel,
              streak: newStreak,
              highestStreak: Math.max(gam.highestStreak || 0, newStreak),
              lastActive: now,
              badges: newBadges,
              badgeUnlockDates: newUnlockDates,
              dailyTasksCompleted: weeklyTasks,
              weeklyResetDate: weekStart.toISOString(),
              activityHistory: newHistory,
            },
            ...(newLevel > prevLevel ? {
              showLevelUpModal: true,
              levelUpInfo: { newLevel, title: getLevelTitle(newLevel) },
            } : {}),
          }
        }),

      dismissLevelUpModal: () => set({ showLevelUpModal: false, levelUpInfo: null }),

      computeProfileCompletion: () => {
        try {
          const state = get()
          return computeProfileCompletion(state)
        } catch {
          return 0
        }
      },

      computeInterviewReadiness: () => {
        try {
          const state = get()
          const atsScore = state.atsScore?.overall || state?.dashboardStats?.averageATS || 0
          const profileCompletion = get().computeProfileCompletion()
          const resumeQuality = state.atsScore?.aiAnalysis?.resumeQuality || atsScore
          const history = safeHistory(state.gamification)
          const interviewPractice = history.filter(h => h.type === "interview").length
          const practiceScore = Math.min(100, interviewPractice * 20)
          const skillGapDone = history.filter(h => h.type === "skill_gap").length
          const skillScore = Math.min(100, skillGapDone * 25)

          const readiness = Math.round(
            atsScore * 0.35 +
            profileCompletion * 0.20 +
            resumeQuality * 0.20 +
            practiceScore * 0.15 +
            skillScore * 0.10
          )
          return Math.min(100, Math.max(0, readiness))
        } catch {
          return 0
        }
      },

      getStreakDays: () => {
        try {
          const state = get()
          const history = safeHistory(state.gamification)
          const activeDays = new Set(
            history.map(h => {
              const d = new Date(h.timestamp)
              d.setHours(0, 0, 0, 0)
              return d.getTime()
            })
          )
          const weekStart = getWeekStart()
          return Array.from({ length: 7 }, (_, i) => {
            const dayDate = new Date(weekStart)
            dayDate.setDate(weekStart.getDate() + i)
            return activeDays.has(dayDate.getTime())
          })
        } catch {
          return [false, false, false, false, false, false, false]
        }
      },

      getWeeklyProgress: () => {
        try {
          const state = get()
          const gam = { ...DEFAULT_GAMIFICATION, ...state.gamification }
          const weekStart = getWeekStart()
          const history = safeHistory(gam)
          const weekActivities = history.filter(h => new Date(h.timestamp) >= weekStart)
          const uniqueDays = new Set(weekActivities.map(h => {
            const d = new Date(h.timestamp)
            return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`
          })).size
          const now = new Date()
          const dayOfWeek = now.getDay()
          const daysLeft = 7 - (dayOfWeek === 0 ? 7 : dayOfWeek)
          return {
            completed: Math.min(uniqueDays, gam.weeklyGoal),
            total: gam.weeklyGoal,
            daysLeft,
          }
        } catch {
          return { completed: 0, total: 5, daysLeft: 7 }
        }
      },

      getATSStats: () => {
        try {
          const state = get()
          const currentScore = state.atsScore?.overall || 0
          const history = safeHistory(state.gamification)
          const analysisRecords = history.filter(h => h.type === "analysis" && h.xpEarned > 0)
          const scores = analysisRecords.map(h => h.xpEarned)
          if (scores.length === 0 && currentScore > 0) {
            return { latest: currentScore, average: currentScore, highest: currentScore, lowest: currentScore }
          }
          const allScores = currentScore > 0 ? [...scores, currentScore] : scores
          return {
            latest: currentScore,
            average: allScores.length > 0 ? Math.round(allScores.reduce((a, b) => a + b, 0) / allScores.length) : 0,
            highest: allScores.length > 0 ? Math.max(...allScores) : 0,
            lowest: allScores.length > 0 ? Math.min(...allScores) : 0,
          }
        } catch {
          return { latest: 0, average: 0, highest: 0, lowest: 0 }
        }
      },

      getXPProgress: () => {
        try {
          const state = get()
          const gam = { ...DEFAULT_GAMIFICATION, ...state.gamification }
          const level = gam.level || 1
          const thresholds = getLevelThresholds(level)
          const xpInLevel = gam.xp - thresholds.min
          const xpForLevel = thresholds.max - thresholds.min
          return {
            current: gam.xp,
            needed: Math.max(0, xpForLevel - xpInLevel),
            percentage: xpForLevel > 0 ? Math.min(100, Math.round((xpInLevel / xpForLevel) * 100)) : 0,
          }
        } catch {
          return { current: 0, needed: 100, percentage: 0 }
        }
      },

      getLevelInfo: () => {
        try {
          const state = get()
          const gam = { ...DEFAULT_GAMIFICATION, ...state.gamification }
          const level = gam.level || 1
          const thresholds = getLevelThresholds(level)
          const xpInLevel = gam.xp - thresholds.min
          const xpForLevel = thresholds.max - thresholds.min
          return {
            level,
            title: getLevelTitle(level),
            xpInLevel,
            xpForLevel,
            percentage: xpForLevel > 0 ? Math.min(100, Math.round((xpInLevel / xpForLevel) * 100)) : 0,
          }
        } catch {
          return { level: 1, title: "Newcomer", xpInLevel: 0, xpForLevel: 99, percentage: 0 }
        }
      },

      getAllBadges: () => {
        try {
          const state = get()
          const gam = { ...DEFAULT_GAMIFICATION, ...state.gamification }
          const history = safeHistory(gam)
          const ctx = buildBadgeContext(state, history, gam.xp, gam.level, gam.streak)
          const unlockedIds = Array.isArray(gam.badges) ? gam.badges : []
          const unlockDates = gam.badgeUnlockDates || {}
          return computeAllBadges(ctx, unlockedIds, unlockDates)
        } catch {
          return []
        }
      },

      setRecommendationOverride: (id, status) =>
        set((state) => ({
          recommendationOverrides: { ...state.recommendationOverrides, [id]: status },
        })),

      clearRecommendationOverride: (id) =>
        set((state) => {
          const next = { ...state.recommendationOverrides }
          delete next[id]
          return { recommendationOverrides: next }
        }),
    }),
    {
      name: "resume-analyzer-storage",
      partialize: (state) => ({
        resumes: state.resumes,
        currentResume: state.currentResume,
        atsScore: state.atsScore,
        jobMatch: state.jobMatch,
        dashboardStats: state.dashboardStats,
        settings: state.settings,
        notifications: state.notifications,
        theme: state.theme,
        user: state.user,
        isAuthenticated: state.isAuthenticated,
        gamification: state.gamification,
        recommendationOverrides: state.recommendationOverrides,
      }),
      merge: (persistedState, currentState) => {
        const persisted = persistedState as Partial<AppState> | undefined
        if (!persisted) return currentState

        const persistedGam = (persisted.gamification ?? {}) as Partial<Gamification>
        const mergedGamification: Gamification = {
          ...DEFAULT_GAMIFICATION,
          ...persistedGam,
          highestStreak: persistedGam.highestStreak ?? 0,
          badgeUnlockDates: (persistedGam.badgeUnlockDates && typeof persistedGam.badgeUnlockDates === "object" && !Array.isArray(persistedGam.badgeUnlockDates))
            ? (persistedGam.badgeUnlockDates as Record<string, string>)
            : {},
          badges: Array.isArray(persistedGam.badges) ? persistedGam.badges : [],
          activityHistory: Array.isArray(persistedGam.activityHistory) ? persistedGam.activityHistory : [],
        }

        return {
          ...currentState,
          ...persisted,
          gamification: mergedGamification,
          recommendationOverrides: persisted.recommendationOverrides ?? {},
          showLevelUpModal: false,
          levelUpInfo: null,
          dashboardStats: {
            ...DEFAULT_DASHBOARD_STATS,
            ...(persisted.dashboardStats ?? {}),
            recentAnalyses: Array.isArray(persisted.dashboardStats?.recentAnalyses) ? persisted.dashboardStats!.recentAnalyses : [],
            topSkills: Array.isArray(persisted.dashboardStats?.topSkills) ? persisted.dashboardStats!.topSkills : [],
          },
        }
      },
    }
  )
)
