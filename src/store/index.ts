import { create } from "zustand"
import { persist } from "zustand/middleware"
import type { ResumeData, ATSScore, DashboardStats, UserSettings, Notification, JobMatch } from "@/types"

export interface User {
  id: string
  name: string
  email: string
  avatar: string
  plan: "free" | "pro" | "enterprise"
  provider: "email" | "google" | "github"
  providerAccountId?: string
  createdAt: string
}

export interface RegisteredUser extends Omit<User, "plan"> {
  passwordHash?: string
}

interface Gamification {
  xp: number
  streak: number
  lastActive: string
  badges: string[]
  level: number
  weeklyGoal: number
  dailyTasksCompleted: number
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

  registeredUsers: RegisteredUser[]

  setCurrentResume: (resume: ResumeData | null) => void
  setATSScore: (score: ATSScore | null) => void
  setJobMatch: (match: JobMatch | null) => void
  addResume: (resume: ResumeData) => void
  removeResume: (id: string) => void
  setIsAnalyzing: (v: boolean) => void
  setIsUploading: (v: boolean) => void
  updateSettings: (settings: Partial<UserSettings>) => void
  addNotification: (notification: Omit<Notification, "id" | "createdAt">) => void
  markNotificationRead: (id: string) => void
  setTheme: (theme: "light" | "dark" | "system") => void
  login: (user: User) => void
  logout: () => void
  registerUser: (user: RegisteredUser) => void
  findUserByEmail: (email: string) => RegisteredUser | undefined
  upsertOAuthUser: (user: RegisteredUser) => void
  addXP: (amount: number) => void
  completeDailyTask: () => void
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      resumes: [],
      currentResume: null,
      atsScore: null,
      jobMatch: null,
      dashboardStats: {
        totalResumes: 0,
        averageATS: 0,
        interviewReadiness: 0,
        profileCompletion: 65,
        recentAnalyses: [],
        topSkills: [],
      },
      settings: {
        theme: "system",
        language: "en",
        emailNotifications: true,
        profileVisibility: "public",
        apiKeys: {},
      },
      notifications: [],
      isAnalyzing: false,
      isUploading: false,
      theme: "system",

      user: null,
      isAuthenticated: false,
      gamification: {
        xp: 0,
        streak: 0,
        lastActive: new Date().toISOString(),
        badges: [],
        level: 1,
        weeklyGoal: 5,
        dailyTasksCompleted: 0,
      },

      registeredUsers: [],

      setCurrentResume: (resume) => set({ currentResume: resume }),
      setATSScore: (score) => set({ atsScore: score }),
      setJobMatch: (match) => set({ jobMatch: match }),
      addResume: (resume) =>
        set((state) => ({
          resumes: [resume, ...state.resumes],
          dashboardStats: {
            ...state.dashboardStats,
            totalResumes: state.dashboardStats.totalResumes + 1,
          },
        })),
      removeResume: (id) =>
        set((state) => ({
          resumes: state.resumes.filter((r) => r.id !== id),
          dashboardStats: {
            ...state.dashboardStats,
            totalResumes: state.dashboardStats.totalResumes - 1,
          },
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
        set({
          user,
          isAuthenticated: true,
          gamification: {
            ...get().gamification,
            lastActive: new Date().toISOString(),
          },
        }),

      logout: () =>
        set({
          user: null,
          isAuthenticated: false,
          currentResume: null,
          atsScore: null,
          jobMatch: null,
        }),

      registerUser: (registeredUser) =>
        set((state) => ({
          registeredUsers: [...state.registeredUsers, registeredUser],
        })),

      findUserByEmail: (email) =>
        get().registeredUsers.find(
          (u) => u.email.toLowerCase() === email.toLowerCase()
        ),

      upsertOAuthUser: (oauthUser) =>
        set((state) => {
          const existing = state.registeredUsers.find(
            (u) =>
              u.provider === oauthUser.provider &&
              u.providerAccountId === oauthUser.providerAccountId
          )
          if (existing) {
            return {
              registeredUsers: state.registeredUsers.map((u) =>
                u.id === existing.id
                  ? { ...u, name: oauthUser.name, email: oauthUser.email, avatar: oauthUser.avatar }
                  : u
              ),
            }
          }
          return {
            registeredUsers: [...state.registeredUsers, oauthUser],
          }
        }),

      addXP: (amount) =>
        set((state) => {
          const newXP = state.gamification.xp + amount
          const newLevel = Math.floor(newXP / 100) + 1
          const newBadges = [...state.gamification.badges]
          if (newLevel > state.gamification.level && !newBadges.includes(`level-${newLevel}`)) {
            newBadges.push(`level-${newLevel}`)
          }
          return {
            gamification: {
              ...state.gamification,
              xp: newXP,
              level: newLevel,
              badges: newBadges,
              lastActive: new Date().toISOString(),
            },
          }
        }),

      completeDailyTask: () =>
        set((state) => ({
          gamification: {
            ...state.gamification,
            dailyTasksCompleted: state.gamification.dailyTasksCompleted + 1,
            lastActive: new Date().toISOString(),
          },
        })),
    }),
    {
      name: "resume-analyzer-storage",
    }
  )
)
