"use client"

import { useEffect, useState, useRef } from "react"
import { motion } from "framer-motion"
import {
  FileText,
  Target,
  CheckCircle2,
  User,
  Sparkles,
  TrendingUp,
  Flame,
  Zap,
  Trophy,
  Calendar,
  Star,
  ArrowUpRight,
  Upload,
  BarChart3,
  FileSignature,
  Mail,
  Clock,
} from "lucide-react"
import RecentAnalyses from "@/components/dashboard/recent-analyses"
import QuickActions from "@/components/dashboard/quick-actions"
import ActivityTimeline from "@/components/dashboard/activity-timeline"
import AIRecommendations from "@/components/dashboard/ai-recommendations"
import { useAppStore } from "@/store"

const quotes = [
  "The secret of getting ahead is getting started.",
  "Success is not final, failure is not fatal: it is the courage to continue that counts.",
  "Your future is created by what you do today, not tomorrow.",
  "Opportunities don't happen, you create them.",
  "The only way to do great work is to love what you do.",
]

function getRandomQuote() {
  return quotes[Math.floor(Math.random() * quotes.length)]
}

function useCountUp(end: number, duration = 1200) {
  const [count, setCount] = useState(0)
  const frameRef = useRef<number>(0)

  useEffect(() => {
    let startTime: number | null = null
    const step = (timestamp: number) => {
      if (!startTime) startTime = timestamp
      const progress = Math.min((timestamp - startTime) / duration, 1)
      setCount(Math.floor(progress * end))
      if (progress < 1) {
        frameRef.current = requestAnimationFrame(step)
      }
    }
    frameRef.current = requestAnimationFrame(step)
    return () => cancelAnimationFrame(frameRef.current)
  }, [end, duration])

  return count
}

function StatCard({
  icon: Icon,
  label,
  value,
  suffix,
  trend,
  trendValue,
  color,
  delay,
}: {
  icon: typeof FileText
  label: string
  value: number
  suffix?: string
  trend?: "up" | "down"
  trendValue?: string
  color: string
  delay: number
}) {
  const animated = useCountUp(value)

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay, ease: [0.25, 0.46, 0.45, 0.94] }}
      className="group relative overflow-hidden rounded-2xl border border-white/20 bg-white/10 p-5 backdrop-blur-md transition-all duration-300 hover:border-white/30 hover:bg-white/15 hover:shadow-xl dark:border-white/10 dark:bg-white/5"
    >
      <div className="relative flex items-start justify-between">
        <div className="space-y-2">
          <p className="text-sm font-medium text-muted-foreground">{label}</p>
          <div className="flex items-baseline gap-1">
            <span className="text-3xl font-bold tracking-tight">{animated}</span>
            {suffix && <span className="text-lg font-medium text-muted-foreground">{suffix}</span>}
          </div>
          {trend && trendValue && (
            <div className="flex items-center gap-1">
              <TrendingUp
                className={`h-3 w-3 ${trend === "up" ? "text-emerald-500" : "text-red-500 rotate-180"}`}
              />
              <span
                className={`text-xs font-semibold ${trend === "up" ? "text-emerald-500" : "text-red-500"}`}
              >
                {trend === "up" ? "+" : "-"}{trendValue}
              </span>
              <span className="text-xs text-muted-foreground">vs last month</span>
            </div>
          )}
        </div>
        <div
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br shadow-lg ${color}`}
        >
          <Icon className="h-5 w-5 text-white" />
        </div>
      </div>
      <div
        className={`absolute -bottom-6 -right-6 h-20 w-20 rounded-full bg-gradient-to-br opacity-10 blur-2xl ${color}`}
      />
    </motion.div>
  )
}

function GamificationSection() {
  const gamification = useAppStore((s) => s.gamification)
  const level = gamification.level
  const xp = gamification.xp
  const streak = gamification.streak
  const badges = gamification.badges
  const weeklyGoal = gamification.weeklyGoal
  const dailyTasks = gamification.dailyTasksCompleted

  const xpForNextLevel = level * 100
  const xpProgress = (xp % 100)
  const weeklyProgress = Math.min((dailyTasks / weeklyGoal) * 100, 100)

  const earnedBadges = [
    { icon: "🔥", name: "7-Day Streak", earned: streak >= 7 },
    { icon: "🎯", name: "Sharpshooter", earned: badges.includes("level-3") },
    { icon: "⚡", name: "Speed Coder", earned: badges.includes("level-5") },
    { icon: "🏆", name: "Champion", earned: badges.includes("level-10") },
    { icon: "📚", name: "Bookworm", earned: xp >= 200 },
    { icon: "💎", name: "Diamond", earned: xp >= 500 },
  ]

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.65 }}
      className="rounded-2xl border border-white/20 bg-white/10 p-6 backdrop-blur-md dark:border-white/10 dark:bg-white/5"
    >
      <div className="mb-5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-amber-500 to-orange-500">
            <Trophy className="h-5 w-5 text-white" />
          </div>
          <div>
            <h3 className="text-lg font-semibold">Level {level}</h3>
            <p className="text-sm text-muted-foreground">Keep learning to level up</p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-2xl font-bold text-amber-400">{xp} XP</p>
          <p className="text-xs text-muted-foreground">{xpForNextLevel - xp} XP to next level</p>
        </div>
      </div>

      <div className="mb-5 space-y-1">
        <div className="flex justify-between text-xs text-muted-foreground">
          <span>Level {level}</span>
          <span>Level {level + 1}</span>
        </div>
        <div className="h-3 overflow-hidden rounded-full bg-white/5">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${xpProgress}%` }}
            transition={{ duration: 1, delay: 0.8, ease: "easeOut" }}
            className="h-full rounded-full bg-gradient-to-r from-amber-500 to-orange-500"
          />
        </div>
      </div>

      <div className="mb-5 flex items-center gap-3 rounded-xl border border-orange-500/20 bg-orange-500/10 p-4">
        <Flame className="h-6 w-6 text-orange-500" />
        <div>
          <p className="text-sm font-semibold">{streak} Day Streak</p>
          <p className="text-xs text-muted-foreground">Keep it going!</p>
        </div>
        <div className="ml-auto text-2xl">🔥</div>
      </div>

      <div className="mb-4">
        <div className="mb-2 flex justify-between text-xs text-muted-foreground">
          <span>Weekly Goal</span>
          <span>{dailyTasks}/{weeklyGoal} tasks</span>
        </div>
        <div className="h-2 overflow-hidden rounded-full bg-white/5">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${weeklyProgress}%` }}
            transition={{ duration: 1, delay: 0.9, ease: "easeOut" }}
            className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-400"
          />
        </div>
      </div>

      <div>
        <p className="mb-3 text-sm font-semibold">Badges Earned</p>
        <div className="flex flex-wrap gap-2">
          {earnedBadges.map((badge) => (
            <div
              key={badge.name}
              className={`flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-all ${
                badge.earned
                  ? "border-amber-500/30 bg-amber-500/10 text-amber-400"
                  : "border-white/5 bg-white/5 text-muted-foreground/40"
              }`}
            >
              <span>{badge.earned ? badge.icon : "🔒"}</span>
              {badge.name}
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  )
}

export default function DashboardPage() {
  const stats = useAppStore((s) => s.dashboardStats)
  const gamification = useAppStore((s) => s.gamification)
  const user = useAppStore((s) => s.user)
  const quote = getRandomQuote()

  const firstName = user?.name?.split(" ")[0] || ""

  return (
    <div className="relative min-h-full">
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 h-96 w-96 rounded-full bg-violet-500/10 blur-3xl" />
        <div className="absolute top-1/3 -left-40 h-80 w-80 rounded-full bg-blue-500/10 blur-3xl" />
        <div className="absolute bottom-0 right-1/4 h-72 w-72 rounded-full bg-emerald-500/10 blur-3xl" />
      </div>

      <div className="relative mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Welcome Card */}
        <motion.div
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.25, 0.46, 0.45, 0.94] }}
          className="mb-8 overflow-hidden rounded-2xl border border-white/20 bg-white/10 backdrop-blur-xl dark:border-white/10 dark:bg-white/5"
        >
          <div className="relative px-8 py-8">
            <div className="absolute inset-0 bg-gradient-to-r from-violet-600/10 via-blue-600/10 to-cyan-600/10" />
            <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
              <div className="space-y-2">
                <motion.h1
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.5, delay: 0.15 }}
                  className="text-2xl font-bold tracking-tight sm:text-3xl"
                >
                  Welcome back{firstName ? `, ${firstName}` : ""} 👋
                </motion.h1>
                <motion.p
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.5, delay: 0.25 }}
                  className="flex items-center gap-2 text-muted-foreground"
                >
                  <Sparkles className="h-4 w-4 text-violet-500" />
                  <span className="text-sm italic">&ldquo;{quote}&rdquo;</span>
                </motion.p>
              </div>
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.4, delay: 0.3 }}
                className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/10 px-4 py-3 backdrop-blur-sm dark:bg-white/5"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-violet-500 to-purple-600">
                  <span className="text-sm font-bold text-white">{firstName[0]}</span>
                </div>
                <div>
                  <p className="text-sm font-semibold">Level {gamification.level} Member</p>
                  <p className="flex items-center gap-1 text-xs text-muted-foreground">
                    <Zap className="h-3 w-3 text-amber-500" />
                    {gamification.xp} XP earned
                  </p>
                </div>
              </motion.div>
            </div>
          </div>
        </motion.div>

        {/* Stats Grid */}
        <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            icon={FileText}
            label="Total Resumes"
            value={stats.totalResumes || 12}
            trend="up"
            trendValue="3"
            color="from-blue-500 to-cyan-400"
            delay={0.1}
          />
          <StatCard
            icon={Target}
            label="Average ATS Score"
            value={stats.averageATS || 78}
            suffix="%"
            trend="up"
            trendValue="5%"
            color="from-violet-500 to-purple-500"
            delay={0.15}
          />
          <StatCard
            icon={CheckCircle2}
            label="Interview Readiness"
            value={stats.interviewReadiness || 82}
            suffix="%"
            trend="up"
            trendValue="8%"
            color="from-emerald-500 to-teal-400"
            delay={0.2}
          />
          <StatCard
            icon={User}
            label="Profile Completion"
            value={stats.profileCompletion || 65}
            suffix="%"
            trend="up"
            trendValue="12%"
            color="from-orange-500 to-amber-400"
            delay={0.25}
          />
          <StatCard
            icon={Flame}
            label="Daily Streak"
            value={gamification.streak}
            trend="up"
            trendValue="2"
            color="from-red-500 to-orange-400"
            delay={0.3}
          />
          <StatCard
            icon={Zap}
            label="XP Points"
            value={gamification.xp}
            trend="up"
            trendValue="150"
            color="from-amber-500 to-yellow-400"
            delay={0.35}
          />
          <StatCard
            icon={Calendar}
            label="Weekly Goal"
            value={Math.min(gamification.dailyTasksCompleted, gamification.weeklyGoal)}
            suffix={`/ ${gamification.weeklyGoal}`}
            color="from-teal-500 to-green-400"
            delay={0.4}
          />
          <StatCard
            icon={Star}
            label="Current Level"
            value={gamification.level}
            trend="up"
            trendValue="1"
            color="from-pink-500 to-rose-400"
            delay={0.45}
          />
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
          {/* Left Column */}
          <div className="space-y-6 xl:col-span-2">
            <RecentAnalyses />

            {/* AI Recommendations */}
            <AIRecommendations />
          </div>

          {/* Right Column */}
          <div className="space-y-6">
            <QuickActions />
            <ActivityTimeline />
            <GamificationSection />
          </div>
        </div>
      </div>
    </div>
  )
}
