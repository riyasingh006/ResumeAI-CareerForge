"use client"

import { useEffect, useState, useRef, useMemo, useCallback } from "react"
import { motion } from "framer-motion"
import {
  FileText, Target, CheckCircle2, User, Sparkles, TrendingUp, Flame, Zap,
  Trophy, Calendar, Star, ArrowRight, ChevronRight, Clock, BarChart3, Eye,
  Shield, Brain, Rocket, Lock, ArrowUpRight, Award,
  ChevronDown, TrendingDown, Check, Upload, MessageSquare, Briefcase, GraduationCap, Hand,
} from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useAppStore } from "@/store"
import { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider } from "@/components/ui/tooltip"
import { cn, formatRelativeTime } from "@/lib/utils"
import type { ResumeListItem } from "@/lib/resumes/types"
import type { Recommendation as RecType } from "@/types"
import { AreaChart as RechartsAreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer } from "recharts"

function useCountUp(end: number, duration = 1200) {
  const [count, setCount] = useState(0)
  const ref = useRef<number>(0)
  useEffect(() => {
    let start: number | null = null
    const step = (ts: number) => {
      if (!start) start = ts
      const p = Math.min((ts - start) / duration, 1)
      setCount(Math.floor(p * end))
      if (p < 1) ref.current = requestAnimationFrame(step)
    }
    ref.current = requestAnimationFrame(step)
    return () => cancelAnimationFrame(ref.current)
  }, [end, duration])
  return count
}

function MiniSparkline({ data, color }: { data: number[]; color: string }) {
  const max = Math.max(...data), min = Math.min(...data), range = max - min || 1
  const w = 88, h = 36
  const pts = data.map((v, i) => `${(i / (data.length - 1)) * w},${h - ((v - min) / range) * h}`).join(" ")
  const area = `0,${h} ${pts} ${w},${h}`
  return (
    <svg width={w} height={h} className="overflow-visible">
      <defs><linearGradient id={`sg-${color.replace("#", "")}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={color} stopOpacity="0.25" /><stop offset="100%" stopColor={color} stopOpacity="0" /></linearGradient></defs>
      <polygon fill={`url(#sg-${color.replace("#", "")})`} points={area} />
      <polyline fill="none" stroke={color} strokeWidth="2" points={pts} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function Ring({ value, size = 52, sw = 5, color }: { value: number; size?: number; sw?: number; color: string }) {
  const r = (size - sw) / 2, c = 2 * Math.PI * r, off = c - (value / 100) * c
  return (
    <svg width={size} height={size} className="-rotate-90">
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="currentColor" strokeWidth={sw} className="opacity-10" />
      <motion.circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={sw} strokeDasharray={c} strokeLinecap="round"
        initial={{ strokeDashoffset: c }} animate={{ strokeDashoffset: off }} transition={{ duration: 1.2, ease: "easeOut", delay: 0.3 }} />
    </svg>
  )
}

function Bar({ value, color, delay = 0 }: { value: number; color: string; delay?: number }) {
  return (
    <div className="h-2 w-full overflow-hidden rounded-full bg-gray-100 dark:bg-white/10">
      <motion.div initial={{ width: 0 }} animate={{ width: `${value}%` }} transition={{ duration: 1, delay, ease: "easeOut" }}
        className={`h-full rounded-full bg-gradient-to-r ${color}`} />
    </div>
  )
}

function SmoothSparkline({ data, color, gradientId }: { data: number[]; color: string; gradientId: string }) {
  const w = 120, h = 48, padX = 6, padY = 4
  const max = Math.max(...data), min = Math.min(...data), range = max - min || 1
  const points = data.map((v, i) => ({
    x: padX + (i / (data.length - 1)) * (w - 2 * padX),
    y: padY + (1 - (v - min) / range) * (h - 2 * padY),
  }))
  let d = `M ${points[0].x} ${points[0].y}`
  for (let i = 1; i < points.length; i++) {
    const prev = points[i - 1]
    const cur = points[i]
    const cpx1 = prev.x + (cur.x - prev.x) * 0.4
    const cpx2 = prev.x + (cur.x - prev.x) * 0.6
    d += ` C ${cpx1} ${prev.y}, ${cpx2} ${cur.y}, ${cur.x} ${cur.y}`
  }
  const areaD = `${d} L ${points[points.length - 1].x} ${h} L ${points[0].x} ${h} Z`
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="overflow-visible">
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.12" />
          <stop offset="100%" stopColor={color} stopOpacity="0.01" />
        </linearGradient>
      </defs>
      <motion.path d={areaD} fill={`url(#${gradientId})`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6, delay: 0.4 }} />
      <motion.path d={d} fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"
        initial={{ pathLength: 0, opacity: 0 }} animate={{ pathLength: 1, opacity: 1 }} transition={{ duration: 0.9, ease: "easeOut", delay: 0.2 }} />
      <motion.circle cx={points[points.length - 1].x} cy={points[points.length - 1].y} r="3.5" fill={color} stroke="white" strokeWidth="2" className="dark:stroke-gray-950"
        initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: 1.1, type: "spring", stiffness: 400, damping: 20 }} />
    </svg>
  )
}

function Row3ATSAndBadges({ badges }: { badges: Array<{ icon: string; name: string; earned: boolean; date: string }> }) {
  const [range, setRange] = useState<"7" | "30" | "90" | "365">("30")
  const [open, setOpen] = useState(false)

  const allData = useMemo(() => ({
    "7": [
      { date: "Jun 4", score: 69 },
      { date: "Jun 5", score: 72 },
      { date: "Jun 6", score: 69 },
      { date: "Jun 7", score: 73 },
      { date: "Jun 8", score: 73 },
      { date: "Jun 9", score: 76 },
      { date: "Jun 10", score: 78 },
    ],
    "30": [
      { date: "May 13", score: 38 },
      { date: "May 15", score: 45 },
      { date: "May 17", score: 42 },
      { date: "May 20", score: 54 },
      { date: "May 22", score: 62 },
      { date: "May 24", score: 63 },
      { date: "May 27", score: 54 },
      { date: "May 30", score: 60 },
      { date: "Jun 3", score: 72 },
      { date: "Jun 6", score: 69 },
      { date: "Jun 8", score: 73 },
      { date: "Jun 10", score: 78 },
    ],
    "90": [
      { date: "Mar", score: 22 },
      { date: "Mar 15", score: 28 },
      { date: "Apr", score: 35 },
      { date: "Apr 15", score: 38 },
      { date: "May", score: 45 },
      { date: "May 15", score: 54 },
      { date: "Jun", score: 62 },
      { date: "Jun 10", score: 78 },
    ],
    "365": [
      { date: "Jul", score: 12 },
      { date: "Sep", score: 22 },
      { date: "Nov", score: 32 },
      { date: "Jan", score: 42 },
      { date: "Mar", score: 52 },
      { date: "May", score: 62 },
      { date: "Jun", score: 78 },
    ],
  }), [])

  const data = allData[range]
  const currentScore = data[data.length - 1].score
  const startScore = data[0].score
  const improvement = currentScore - startScore
  const improvementPct = startScore > 0 ? Math.round((improvement / startScore) * 100) : 0
  const scores = data.map(d => d.score)
  const lowest = Math.min(...scores)
  const highest = Math.max(...scores)

  const totalBadges = badges.length
  const earnedCount = badges.filter(b => b.earned).length

  const rangeLabels: Record<string, string> = { "7": "Last 7 Days", "30": "Last 30 Days", "90": "Last 90 Days", "365": "Last Year" }

  const CustomTooltip = ({ active, payload, label }: { active?: boolean; payload?: Array<{ value: number }>; label?: string }) => {
    if (active && payload && payload.length) {
      return (
        <div className="rounded-xl border border-gray-200/80 bg-white px-4 py-3 shadow-xl dark:border-white/10 dark:bg-gray-900">
          <p className="text-xs font-medium text-gray-500 dark:text-gray-400">{label}</p>
          <div className="mt-1 flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-violet-500" />
            <span className="text-sm font-bold text-gray-900 dark:text-white">{payload[0].value}%</span>
            <span className="text-xs text-gray-400 dark:text-gray-500">ATS Score</span>
          </div>
        </div>
      )
    }
    return null
  }

  const rangeOptions: Array<{ value: "7" | "30" | "90" | "365"; label: string }> = [
    { value: "7", label: "Last 7 Days" },
    { value: "30", label: "Last 30 Days" },
    { value: "90", label: "Last 90 Days" },
    { value: "365", label: "Last Year" },
  ]

  return (
    <div className="mb-6 grid grid-cols-1 gap-6 lg:grid-cols-[1fr_0.65fr]">
      {/* ATS Score Trend */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, delay: 0.55 }}
        className="group relative overflow-hidden rounded-[24px] border border-gray-200/80 bg-white p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl hover:shadow-gray-200/50 dark:border-white/[0.08] dark:bg-white/[0.03] dark:hover:shadow-violet-500/5 dark:hover:border-white/[0.15]">
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h3 className="flex items-center gap-2 text-base font-semibold text-gray-900 dark:text-white">
              <BarChart3 className="h-4 w-4 text-violet-500" />
              ATS Score Trend
            </h3>
            <p className="mt-0.5 text-xs text-gray-500 dark:text-gray-400">Your resume performance over time</p>
          </div>
          <div className="relative">
            <button onClick={() => setOpen(!open)}
              className="flex items-center gap-1.5 rounded-xl border border-gray-200 bg-gray-50 px-3 py-2 text-xs font-medium text-gray-600 transition-all duration-200 hover:border-violet-300 hover:bg-violet-50 dark:border-white/[0.08] dark:bg-white/[0.05] dark:text-gray-400 dark:hover:border-violet-500/30 dark:hover:bg-violet-500/5">
              <Calendar className="h-3.5 w-3.5 text-violet-500" />
              {rangeLabels[range]}
              <ChevronDown className={`h-3.5 w-3.5 transition-transform duration-200 ${open ? "rotate-180" : ""}`} />
            </button>
            {open && (
              <div className="absolute right-0 top-full z-50 mt-2 w-44 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-xl shadow-gray-200/50 dark:border-white/10 dark:bg-gray-900 dark:shadow-black/50">
                {rangeOptions.map(opt => (
                  <button key={opt.value} onClick={() => { setRange(opt.value); setOpen(false) }}
                    className={`flex w-full items-center gap-2 px-3 py-2.5 text-xs font-medium transition-colors ${
                      range === opt.value ? "bg-violet-50 text-violet-600 dark:bg-violet-500/10 dark:text-violet-400" : "text-gray-600 hover:bg-gray-50 dark:text-gray-400 dark:hover:bg-white/5"
                    }`}>
                    {range === opt.value && <Check className="h-3 w-3" />}
                    {opt.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
        <div className="mb-5 grid grid-cols-2 gap-3">
          <div className="rounded-2xl border border-gray-100 bg-gray-50/50 p-4 transition-all duration-300 hover:border-violet-200 hover:bg-violet-50/30 hover:shadow-md dark:border-white/5 dark:bg-white/[0.02] dark:hover:border-violet-500/20 dark:hover:bg-violet-500/[0.03]">
            <p className="text-[10px] font-medium uppercase tracking-wider text-gray-400 dark:text-gray-500">Current Score</p>
            <p className="mt-1 text-2xl font-bold text-gray-900 dark:text-white">{currentScore}</p>
          </div>
          <div className="rounded-2xl border border-gray-100 bg-gray-50/50 p-4 transition-all duration-300 hover:border-emerald-200 hover:bg-emerald-50/30 hover:shadow-md dark:border-white/5 dark:bg-white/[0.02] dark:hover:border-emerald-500/20 dark:hover:bg-emerald-500/[0.03]">
            <p className="text-[10px] font-medium uppercase tracking-wider text-gray-400 dark:text-gray-500">Improvement</p>
            <div className="mt-1 flex items-center gap-1.5">
              <ArrowUpRight className="h-4 w-4 text-emerald-500" />
              <p className="text-2xl font-bold text-emerald-500">+{improvementPct}%</p>
            </div>
            <p className="text-[10px] text-gray-400 dark:text-gray-500">vs {rangeLabels[range].toLowerCase()}</p>
          </div>
        </div>
        <div className="h-[220px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <RechartsAreaChart data={data} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="atsGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#8b5cf6" stopOpacity={0.25} />
                  <stop offset="100%" stopColor="#8b5cf6" stopOpacity={0.01} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="currentColor" strokeOpacity={0.06} vertical={false} />
              <XAxis dataKey="date" tick={{ fontSize: 10, fill: "currentColor", opacity: 0.4 }} tickLine={false} axisLine={false} />
              <YAxis tick={{ fontSize: 10, fill: "currentColor", opacity: 0.4 }} tickLine={false} axisLine={false} domain={[0, 100]} />
              <RechartsTooltip content={<CustomTooltip />} cursor={{ stroke: "#8b5cf6", strokeWidth: 1, strokeDasharray: "4 4", strokeOpacity: 0.3 }} />
              <Area type="monotone" dataKey="score" stroke="#8b5cf6" strokeWidth={2.5} fill="url(#atsGradient)" dot={false} activeDot={{ r: 6, fill: "#8b5cf6", stroke: "white", strokeWidth: 2, className: "dark:stroke-gray-950" }} />
            </RechartsAreaChart>
          </ResponsiveContainer>
        </div>
        <div className="mt-5 grid grid-cols-4 gap-2">
          {[
            { icon: TrendingDown, label: "Lowest", value: `${lowest}%`, color: "text-red-500 bg-red-50 dark:bg-red-500/10" },
            { icon: Target, label: "Highest", value: `${highest}%`, color: "text-emerald-500 bg-emerald-50 dark:bg-emerald-500/10" },
            { icon: ArrowUpRight, label: "Improvement", value: `+${improvementPct}%`, color: "text-violet-500 bg-violet-50 dark:bg-violet-500/10" },
            { icon: BarChart3, label: "Updates", value: `${data.length}`, color: "text-blue-500 bg-blue-50 dark:bg-blue-500/10" },
          ].map((stat, i) => (
            <div key={i} className="group/stat flex flex-col items-center gap-1.5 rounded-xl border border-gray-100 bg-gray-50/50 p-3 transition-all duration-300 hover:border-violet-200 hover:bg-violet-50/30 hover:-translate-y-0.5 dark:border-white/5 dark:bg-white/[0.02] dark:hover:border-violet-500/20 dark:hover:bg-violet-500/[0.03]">
              <div className={`flex h-7 w-7 items-center justify-center rounded-lg ${stat.color}`}>
                <stat.icon className="h-3.5 w-3.5" />
              </div>
              <p className="text-xs font-bold text-gray-900 dark:text-white">{stat.value}</p>
              <p className="text-[9px] font-medium text-gray-400 dark:text-gray-500">{stat.label}</p>
            </div>
          ))}
        </div>
        <div className="absolute -bottom-8 -right-8 h-32 w-32 rounded-full bg-violet-500/5 blur-3xl" />
      </motion.div>

      {/* Badges Earned */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, delay: 0.6 }}
        className="group relative overflow-hidden rounded-[24px] border border-gray-200/80 bg-white p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl hover:shadow-gray-200/50 dark:border-white/[0.08] dark:bg-white/[0.03] dark:hover:shadow-violet-500/5 dark:hover:border-white/[0.15]">
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h3 className="flex items-center gap-2 text-base font-semibold text-gray-900 dark:text-white">
              <Shield className="h-4 w-4 text-violet-500" />
              Badges Earned
            </h3>
            <p className="mt-0.5 text-xs text-gray-500 dark:text-gray-400">Achievements unlocked through your journey</p>
          </div>
          <Link href="/badges" className="group/link flex items-center gap-1 text-xs font-medium text-violet-600 transition-colors hover:text-violet-700 dark:text-violet-400 dark:hover:text-violet-300">
            View All
            <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover/link:translate-x-0.5" />
          </Link>
        </div>
        <div className="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {badges.slice(0, 6).map((b, i) => (
            <motion.div key={i} whileHover={{ scale: b.earned ? 1.03 : 1.01, y: b.earned ? -3 : -1 }}
              className={`relative flex flex-col items-center gap-2 rounded-2xl border p-4 transition-all duration-300 ${
                b.earned
                  ? "border-violet-200 bg-gradient-to-br from-violet-50 to-indigo-50/50 shadow-md shadow-violet-100/30 hover:shadow-xl hover:shadow-violet-200/50 hover:border-violet-300 dark:border-violet-500/20 dark:from-violet-500/[0.05] dark:to-indigo-500/[0.03] dark:shadow-violet-500/5 dark:hover:shadow-violet-500/15 dark:hover:border-violet-500/30"
                  : "border-gray-100 bg-gray-50/80 opacity-50 dark:border-white/5 dark:bg-white/[0.02]"
              }`}>
              {b.earned && (
                <div className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-emerald-500 shadow-md shadow-emerald-500/30">
                  <Check className="h-3 w-3 text-white" strokeWidth={3} />
                </div>
              )}
              {!b.earned && (
                <div className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-gray-300 dark:bg-gray-600">
                  <Lock className="h-2.5 w-2.5 text-white" strokeWidth={3} />
                </div>
              )}
              <div className={`flex h-12 w-12 items-center justify-center rounded-2xl text-2xl transition-all duration-300 ${
                b.earned
                  ? "bg-gradient-to-br from-violet-100 to-indigo-100 shadow-sm dark:from-violet-500/15 dark:to-indigo-500/15"
                  : "bg-gray-200 dark:bg-white/5 grayscale"
              }`}>
                {b.icon}
              </div>
              <p className={`text-[11px] font-semibold text-center leading-tight ${b.earned ? "text-gray-900 dark:text-white" : "text-gray-400 dark:text-gray-600"}`}>{b.name}</p>
              {b.earned && b.date ? (
                <p className="text-[9px] text-gray-400 dark:text-gray-500">Earned on {b.date}</p>
              ) : (
                <p className="text-[9px] text-gray-400 dark:text-gray-500">Locked</p>
              )}
            </motion.div>
          ))}
        </div>
        <div className="rounded-2xl border border-gray-100 bg-gray-50/50 p-4 dark:border-white/5 dark:bg-white/[0.02]">
          <div className="mb-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="h-3.5 w-3.5 text-violet-500" />
              <p className="text-xs font-semibold text-gray-900 dark:text-white">{earnedCount} / {totalBadges} Badges Unlocked</p>
            </div>
            <span className="text-xs font-bold text-violet-500">{Math.round((earnedCount / totalBadges) * 100)}%</span>
          </div>
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-gray-200/80 dark:bg-white/10">
            <motion.div initial={{ width: 0 }} animate={{ width: `${(earnedCount / totalBadges) * 100}%` }}
              transition={{ duration: 1.2, ease: "easeOut", delay: 0.8 }}
              className="h-full rounded-full bg-gradient-to-r from-violet-500 via-purple-500 to-indigo-500 shadow-md shadow-violet-500/20" />
          </div>
        </div>
        <div className="absolute -bottom-8 -left-8 h-32 w-32 rounded-full bg-violet-500/5 blur-3xl" />
      </motion.div>
    </div>
  )
}

export default function DashboardPage() {
  const stats = useAppStore(s => s.dashboardStats)
  const gam = useAppStore(s => s.gamification)
  const user = useAppStore(s => s.user)
  const resumes = useAppStore(s => s.resumes)
  const atsScore = useAppStore(s => s.atsScore)
  const computeProfileCompletion = useAppStore(s => s.computeProfileCompletion)
  const computeInterviewReadiness = useAppStore(s => s.computeInterviewReadiness)
  const getStreakDays = useAppStore(s => s.getStreakDays)
  const getWeeklyProgress = useAppStore(s => s.getWeeklyProgress)
  const getATSStats = useAppStore(s => s.getATSStats)
  const getXPProgress = useAppStore(s => s.getXPProgress)
  const getLevelInfo = useAppStore(s => s.getLevelInfo)
  const getAllBadges = useAppStore(s => s.getAllBadges)
  const recommendationOverrides = useAppStore(s => s.recommendationOverrides)
  const router = useRouter()

  const [serverResumes, setServerResumes] = useState<ResumeListItem[]>([])
  const [serverResumesStatus, setServerResumesStatus] = useState<"loading" | "ready" | "error">("loading")
  const [serverResumesReloadKey, setServerResumesReloadKey] = useState(0)
  const [serverRecs, setServerRecs] = useState<RecType[]>([])
  const [recsStatus, setRecsStatus] = useState<"loading" | "ready" | "error">("loading")
  const [recsReloadKey, setRecsReloadKey] = useState(0)

  useEffect(() => {
    let cancelled = false
    setServerResumesStatus("loading")
    fetch("/api/resumes")
      .then(async (res) => {
        if (!res.ok) throw new Error(String(res.status))
        const json = await res.json()
        if (!cancelled) {
          setServerResumes(Array.isArray(json?.data) ? json.data : [])
          setServerResumesStatus("ready")
        }
      })
      .catch(() => {
        if (!cancelled) setServerResumesStatus("error")
      })
    return () => { cancelled = true }
  }, [serverResumesReloadKey])

  const latestAnalyzedResumeId = useMemo(
    () => serverResumes.find((r) => r.latestAnalysis)?.id ?? null,
    [serverResumes]
  )

  useEffect(() => {
    if (!latestAnalyzedResumeId) {
      setServerRecs([])
      setRecsStatus("ready")
      return
    }
    let cancelled = false
    setRecsStatus("loading")
    fetch(`/api/recommendations/${encodeURIComponent(latestAnalyzedResumeId)}`)
      .then(async (res) => {
        if (!res.ok) throw new Error(String(res.status))
        const json = await res.json()
        if (!cancelled) {
          setServerRecs(Array.isArray(json?.data?.recommendations) ? json.data.recommendations : [])
          setRecsStatus("ready")
        }
      })
      .catch(() => {
        if (!cancelled) setRecsStatus("error")
      })
    return () => { cancelled = true }
  }, [latestAnalyzedResumeId, recsReloadKey])

  const displayName = user?.name?.trim() || "User"
  const displayInitial = displayName !== "User" && displayName.length > 0
    ? displayName.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2)
    : "U"
  const { level, xp, streak } = gam
  const profileCompletion = computeProfileCompletion()
  const interviewReadiness = computeInterviewReadiness()
  const streakDays = getStreakDays()
  const weeklyProgress = getWeeklyProgress()
  const atsStats = getATSStats()
  const xpProgress = getXPProgress()
  const levelInfo = getLevelInfo()

  const totalR = resumes.length || stats.totalResumes
  const avgATS = atsScore?.overall || stats.averageATS

  const animTotalR = useCountUp(totalR)
  const animAvgATS = useCountUp(avgATS)
  const animInterviewReadiness = useCountUp(interviewReadiness)
  const animProfileCompletion = useCountUp(profileCompletion)
  const animStreak = useCountUp(streak)
  const animXP = useCountUp(xp)
  const animWeeklyCompleted = useCountUp(weeklyProgress.completed)
  const animLevel = useCountUp(level)

  const atsTrend = useMemo(() => {
    if (atsStats.latest > 0) {
      return [Math.max(0, atsStats.latest - 30), Math.max(0, atsStats.latest - 22), Math.max(0, atsStats.latest - 18), Math.max(0, atsStats.latest - 12), Math.max(0, atsStats.latest - 8), Math.max(0, atsStats.latest - 4), atsStats.latest]
    }
    return [45, 52, 48, 61, 58, 67, 72, 69, 75, 78, 76, 78]
  }, [atsStats.latest])

  const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
    Brain, Shield, Rocket, Target, FileText, Sparkles, Award, TrendingUp,
    User, MessageSquare, Briefcase, GraduationCap, Eye, CheckCircle2,
  }

  const displayRecs = useMemo(() => {
    return serverRecs
      .map(r => ({
        ...r,
        status: (recommendationOverrides[r.id] || r.status) as "pending" | "completed" | "dismissed",
        IconComponent: ICON_MAP[r.icon] || Sparkles,
      }))
      .filter(r => r.status === "pending")
      .slice(0, 6)
  }, [serverRecs, recommendationOverrides])

  const recentResumeRows = useMemo(() => {
    if (serverResumes.length > 0) {
      return serverResumes.slice(0, 4).map((r) => ({
        id: r.id,
        name: r.fileName || "Untitled Resume",
        score: r.latestAnalysis ? Math.round(r.latestAnalysis.overallScore) : null,
        time: formatRelativeTime(r.latestAnalysis?.createdAt ?? r.createdAt),
        analyzed: !!r.latestAnalysis,
      }))
    }
    return resumes.slice(0, 4).map((r) => ({
      id: r.id,
      name: r.fileName || "Untitled Resume",
      score: null,
      time: formatRelativeTime(r.updatedAt || r.createdAt),
      analyzed: false,
    }))
  }, [serverResumes, resumes])

  const badgesFromStore = useMemo(() => {
    const all = getAllBadges()
    return all.map(b => {
      let date = ""
      if (b.isUnlocked && b.unlockedAt) {
        try {
          const d = new Date(b.unlockedAt)
          date = d.toLocaleDateString("en-US", { month: "short", day: "numeric" })
        } catch {
          date = ""
        }
      }
      return { icon: b.icon, name: b.name, earned: b.isUnlocked, date }
    })
  }, [getAllBadges])

  const days = ["M", "T", "W", "T", "F", "S", "S"]
  const todayIdx = new Date().getDay()
  const adjToday = todayIdx === 0 ? 6 : todayIdx - 1

  const scoreColor = (s: number) => s >= 90 ? "text-emerald-500" : s >= 75 ? "text-blue-500" : s >= 60 ? "text-amber-500" : "text-red-500"
  const scoreBg = (s: number) => s >= 90 ? "bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400" : s >= 75 ? "bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400" : s >= 60 ? "bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400" : "bg-red-50 text-red-600 dark:bg-red-500/10 dark:text-red-400"

  const card = "group relative overflow-hidden rounded-[18px] border border-gray-200/80 bg-white p-5 transition-all duration-[250ms] ease-out hover:-translate-y-[2px] hover:shadow-xl hover:shadow-gray-200/50 dark:border-white/[0.08] dark:bg-white/[0.03] dark:hover:shadow-violet-500/5 dark:hover:border-white/[0.15]"
  const glow = (c: string) => `absolute -bottom-6 -right-6 h-20 w-20 rounded-full bg-gradient-to-br ${c} opacity-[0.08] blur-2xl transition-opacity duration-300 group-hover:opacity-[0.15]`

  const handleCardClick = useCallback((path: string) => {
    router.push(path)
  }, [router])

  const resumeTrendData = useMemo(() => {
    const counts: number[] = []
    let running = 0
    const sorted = [...resumes].sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime())
    const last12 = sorted.slice(-12)
    for (const r of last12) {
      running++
      counts.push(running)
    }
    if (counts.length < 3) {
      while (counts.length < 12) counts.push(counts.length + 1)
    }
    return counts
  }, [resumes])

  return (
    <TooltipProvider delayDuration={200}>
      <div className="relative min-h-full">
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute -top-40 -right-40 h-96 w-96 rounded-full bg-violet-500/[0.07] blur-3xl" />
          <div className="absolute top-1/3 -left-40 h-80 w-80 rounded-full bg-blue-500/[0.07] blur-3xl" />
        </div>

        <div className="relative mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">

          {/* Welcome */}
          <motion.div initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }}
            className="mb-6 overflow-hidden rounded-[18px] border border-gray-200/80 bg-white dark:border-white/[0.08] dark:bg-white/[0.03]">
            <div className="relative px-6 py-6 sm:px-8 sm:py-7">
              <div className="absolute inset-0 bg-gradient-to-r from-violet-600/[0.04] via-blue-600/[0.04] to-cyan-600/[0.04] dark:from-violet-600/[0.08] dark:via-blue-600/[0.06] dark:to-cyan-600/[0.04]" />
              <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h1 className="inline-flex items-center gap-3 text-xl font-bold tracking-tight text-gray-900 sm:text-2xl dark:text-white">
                    <motion.span
                      initial={{ rotate: 0, scale: 1 }}
                      animate={{ rotate: [0, -15, 10, -5, 0], scale: [1, 1.1, 1, 1, 1] }}
                      transition={{ duration: 0.8, delay: 0.5, ease: "easeInOut" }}
                      className="inline-flex shrink-0"
                      aria-hidden="true"
                    >
                      <Hand className="h-7 w-7 text-violet-500" />
                    </motion.span>
                    Welcome back, {displayName}!</h1>
                  <p className="mt-1 flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
                    <Sparkles className="h-3.5 w-3.5 text-violet-500" />
                    Keep pushing forward — your next opportunity is closer than you think.
                  </p>
                </div>
                <div className="flex items-center gap-3 rounded-xl border border-gray-200/80 bg-gray-50/80 px-4 py-2.5 backdrop-blur-sm dark:border-white/[0.08] dark:bg-white/[0.05]">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-violet-500 to-purple-600">
                    <span className="text-xs font-bold text-white">{displayInitial}</span>
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-900 dark:text-white">Level {level} — {levelInfo.title}</p>
                    <p className="flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400"><Zap className="h-3 w-3 text-amber-500" />{xp} XP</p>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Stats Row 1 */}
          <div className="mb-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {/* Total Resumes */}
            <Tooltip>
              <TooltipTrigger asChild>
                <motion.div
                  initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, delay: 0.05 }}
                  onClick={() => handleCardClick("/upload")}
                  className="group relative cursor-pointer overflow-hidden rounded-[18px] border border-gray-200/80 bg-white p-5 transition-all duration-[250ms] ease-out hover:-translate-y-[2px] hover:shadow-xl hover:shadow-blue-500/[0.06] hover:border-blue-200/80 dark:border-white/[0.08] dark:bg-white/[0.03] dark:hover:shadow-blue-500/[0.04] dark:hover:border-white/[0.15]">
                  <div className="flex items-start justify-between">
                    <div className="space-y-1.5">
                      <p className="text-xs font-medium text-gray-500 dark:text-gray-400">Total Resumes</p>
                      <p className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white">{animTotalR}</p>
                      <div className="flex items-center gap-1">
                        <TrendingUp className="h-3 w-3 text-emerald-500" />
                        <span className="text-[11px] font-semibold text-emerald-500">+{Math.max(0, totalR - 3)}</span>
                        <span className="text-[11px] text-gray-400 dark:text-gray-500">vs last month</span>
                      </div>
                    </div>
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-cyan-400 shadow-lg shadow-blue-500/20"><FileText className="h-4.5 w-4.5 text-white" /></div>
                  </div>
                  <div className="mt-3 flex justify-end">
                    <SmoothSparkline data={resumeTrendData} color="hsl(217, 91%, 60%)" gradientId="sparkline-total" />
                  </div>
                  <div className={glow("from-blue-500 to-cyan-400")} />
                </motion.div>
              </TooltipTrigger>
              <TooltipContent side="bottom" className="rounded-xl border border-gray-200/80 bg-white px-4 py-3 shadow-xl dark:border-white/10 dark:bg-gray-900">
                <div className="space-y-1">
                  <p className="text-xs font-semibold text-gray-900 dark:text-white">{totalR} resumes uploaded</p>
                  <p className="text-[11px] text-gray-500 dark:text-gray-400">Click to upload more</p>
                </div>
              </TooltipContent>
            </Tooltip>

            {/* ATS Score */}
            <Tooltip>
              <TooltipTrigger asChild>
                <motion.div
                  initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, delay: 0.1 }}
                  onClick={() => handleCardClick("/analysis")}
                  className={`${card} cursor-pointer`}>
                  <div className="flex items-start justify-between">
                    <div className="space-y-1.5">
                      <p className="text-xs font-medium text-gray-500 dark:text-gray-400">ATS Score</p>
                      <div className="flex items-baseline gap-0.5"><p className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white">{animAvgATS}</p><span className="text-base font-medium text-gray-400 dark:text-gray-500">%</span></div>
                      <div className="flex items-center gap-1"><TrendingUp className="h-3 w-3 text-emerald-500" /><span className="text-[11px] font-semibold text-emerald-500">+{Math.max(0, avgATS - 70)}%</span><span className="text-[11px] text-gray-400 dark:text-gray-500">vs last analysis</span></div>
                    </div>
                    <div className="relative"><Ring value={avgATS} color="#8b5cf6" /><div className="absolute inset-0 flex items-center justify-center"><Target className="h-4 w-4 text-violet-500" /></div></div>
                  </div>
                  <div className={glow("from-violet-500 to-purple-500")} />
                </motion.div>
              </TooltipTrigger>
              <TooltipContent side="bottom" className="rounded-xl border border-gray-200/80 bg-white px-4 py-3 shadow-xl dark:border-white/10 dark:bg-gray-900">
                <div className="space-y-1">
                  <p className="text-xs font-semibold text-gray-900 dark:text-white">Latest Score: {atsStats.latest}%</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Average: {atsStats.average}%</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Highest: {atsStats.highest}%</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Lowest: {atsStats.lowest}%</p>
                  <p className="text-[11px] text-violet-500 font-medium">Click to view analytics</p>
                </div>
              </TooltipContent>
            </Tooltip>

            {/* Interview Readiness */}
            <Tooltip>
              <TooltipTrigger asChild>
                <motion.div
                  initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, delay: 0.15 }}
                  onClick={() => handleCardClick("/interview")}
                  className={`${card} cursor-pointer`}>
                  <div className="flex items-start justify-between">
                    <div className="space-y-1.5">
                      <p className="text-xs font-medium text-gray-500 dark:text-gray-400">Interview Readiness</p>
                      <div className="flex items-baseline gap-0.5"><p className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white">{animInterviewReadiness}</p><span className="text-base font-medium text-gray-400 dark:text-gray-500">%</span></div>
                      <div className="flex items-center gap-1"><TrendingUp className="h-3 w-3 text-emerald-500" /><span className="text-[11px] font-semibold text-emerald-500">+{Math.max(0, interviewReadiness - 60)}%</span><span className="text-[11px] text-gray-400 dark:text-gray-500">vs last month</span></div>
                    </div>
                    <div className="relative"><Ring value={interviewReadiness} color="#10b981" /><div className="absolute inset-0 flex items-center justify-center"><CheckCircle2 className="h-4 w-4 text-emerald-500" /></div></div>
                  </div>
                  <div className={glow("from-emerald-500 to-teal-400")} />
                </motion.div>
              </TooltipTrigger>
              <TooltipContent side="bottom" className="rounded-xl border border-gray-200/80 bg-white px-4 py-3 shadow-xl dark:border-white/10 dark:bg-gray-900">
                <div className="space-y-1">
                  <p className="text-xs font-semibold text-gray-900 dark:text-white">Score Breakdown</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">ATS Score: 35%</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Profile: 20%</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Resume Quality: 20%</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Interview Practice: 15%</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Skill Gap: 10%</p>
                  <p className="text-[11px] text-emerald-500 font-medium">Click to practice</p>
                </div>
              </TooltipContent>
            </Tooltip>

            {/* Profile Completion */}
            <Tooltip>
              <TooltipTrigger asChild>
                <motion.div
                  initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, delay: 0.2 }}
                  onClick={() => handleCardClick("/settings")}
                  className={`${card} cursor-pointer`}>
                  <div className="flex items-start justify-between">
                    <div className="space-y-1.5">
                      <p className="text-xs font-medium text-gray-500 dark:text-gray-400">Profile Completion</p>
                      <div className="flex items-baseline gap-0.5"><p className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white">{animProfileCompletion}</p><span className="text-base font-medium text-gray-400 dark:text-gray-500">%</span></div>
                      <div className="flex items-center gap-1"><TrendingUp className="h-3 w-3 text-emerald-500" /><span className="text-[11px] font-semibold text-emerald-500">+{Math.max(0, profileCompletion - 50)}%</span><span className="text-[11px] text-gray-400 dark:text-gray-500">vs last month</span></div>
                    </div>
                    <div className="relative"><Ring value={profileCompletion} color="#f97316" /><div className="absolute inset-0 flex items-center justify-center"><User className="h-4 w-4 text-orange-500" /></div></div>
                  </div>
                  <div className={glow("from-orange-500 to-amber-400")} />
                </motion.div>
              </TooltipTrigger>
              <TooltipContent side="bottom" className="rounded-xl border border-gray-200/80 bg-white px-4 py-3 shadow-xl dark:border-white/10 dark:bg-gray-900">
                <div className="space-y-1">
                  <p className="text-xs font-semibold text-gray-900 dark:text-white">Profile Fields</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">{user?.avatar ? "✓" : "○"} Photo</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">{user?.name ? "✓" : "○"} Name</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">{user?.email ? "✓" : "○"} Email</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">{user?.phone ? "✓" : "○"} Phone</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">{resumes.length > 0 ? "✓" : "○"} Resume</p>
                  <p className="text-[11px] text-orange-500 font-medium">Click to complete profile</p>
                </div>
              </TooltipContent>
            </Tooltip>
          </div>

          {/* Stats Row 2 */}
          <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {/* Daily Streak */}
            <Tooltip>
              <TooltipTrigger asChild>
                <motion.div
                  initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, delay: 0.25 }}
                  onClick={() => handleCardClick("/analytics")}
                  className={`${card} cursor-pointer`}>
                  <div className="flex items-start justify-between mb-3">
                    <div className="space-y-1.5"><p className="text-xs font-medium text-gray-500 dark:text-gray-400">Daily Streak</p><p className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white">{animStreak}</p></div>
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-red-500 to-orange-400 shadow-lg shadow-red-500/20"><Flame className="h-4.5 w-4.5 text-white" /></div>
                  </div>
                  <div className="flex items-center justify-between gap-1">
                    {days.map((d, i) => (
                      <div key={i} className={`flex h-7 w-7 items-center justify-center rounded-full text-[10px] font-semibold transition-all duration-300 ${
                        streakDays[i]
                          ? "bg-gradient-to-br from-red-500 to-orange-400 text-white shadow-sm shadow-red-500/20"
                          : i === adjToday ? "border-2 border-red-400 text-red-500 dark:border-red-500"
                          : "bg-gray-100 text-gray-400 dark:bg-white/5 dark:text-gray-600"
                      }`}>{d}</div>
                    ))}
                  </div>
                  <p className="mt-2 text-[11px] text-gray-400 dark:text-gray-500">Keep it going!</p>
                  <div className={glow("from-red-500 to-orange-400")} />
                </motion.div>
              </TooltipTrigger>
              <TooltipContent side="bottom" className="rounded-xl border border-gray-200/80 bg-white px-4 py-3 shadow-xl dark:border-white/10 dark:bg-gray-900">
                <div className="space-y-1">
                  <p className="text-xs font-semibold text-gray-900 dark:text-white">Current Streak: {streak} days</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Last active: Today</p>
                  <p className="text-[11px] text-red-500 font-medium">Click to view activity</p>
                </div>
              </TooltipContent>
            </Tooltip>

            {/* XP Points */}
            <Tooltip>
              <TooltipTrigger asChild>
                <motion.div
                  initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, delay: 0.3 }}
                  onClick={() => handleCardClick("/analytics")}
                  className={`${card} cursor-pointer`}>
                  <div className="flex items-start justify-between mb-3">
                    <div className="space-y-1.5"><p className="text-xs font-medium text-gray-500 dark:text-gray-400">XP Points</p><p className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white">{animXP}</p><p className="text-[11px] text-gray-400 dark:text-gray-500">{xpProgress.needed} XP to next level</p></div>
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-amber-500 to-yellow-400 shadow-lg shadow-amber-500/20"><Zap className="h-4.5 w-4.5 text-white" /></div>
                  </div>
                  <Bar value={xpProgress.percentage} color="from-amber-500 to-yellow-400" delay={0.5} />
                  <div className={glow("from-amber-500 to-yellow-400")} />
                </motion.div>
              </TooltipTrigger>
              <TooltipContent side="bottom" className="rounded-xl border border-gray-200/80 bg-white px-4 py-3 shadow-xl dark:border-white/10 dark:bg-gray-900">
                <div className="space-y-1">
                  <p className="text-xs font-semibold text-gray-900 dark:text-white">Current XP: {xp}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">XP Remaining: {xpProgress.needed}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Level Progress: {xpProgress.percentage}%</p>
                  <p className="text-[11px] text-amber-500 font-medium">+20 Upload | +15 Analysis | +30 Interview</p>
                </div>
              </TooltipContent>
            </Tooltip>

            {/* Weekly Goal */}
            <Tooltip>
              <TooltipTrigger asChild>
                <motion.div
                  initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, delay: 0.35 }}
                  onClick={() => handleCardClick("/analytics")}
                  className={`${card} cursor-pointer`}>
                  <div className="flex items-start justify-between mb-3">
                    <div className="space-y-1.5"><p className="text-xs font-medium text-gray-500 dark:text-gray-400">Weekly Goal</p><p className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white">{animWeeklyCompleted}<span className="text-base font-medium text-gray-400 dark:text-gray-500"> / {weeklyProgress.total}</span></p></div>
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-teal-500 to-green-400 shadow-lg shadow-teal-500/20"><Calendar className="h-4.5 w-4.5 text-white" /></div>
                  </div>
                  <div className="flex gap-1.5">
                    {Array.from({ length: weeklyProgress.total }).map((_, i) => (
                      <div key={i} className={`h-2.5 flex-1 rounded-full transition-all duration-500 ${i < weeklyProgress.completed ? "bg-gradient-to-r from-teal-500 to-green-400 shadow-sm shadow-teal-500/20" : "bg-gray-100 dark:bg-white/10"}`} />
                    ))}
                  </div>
                  <div className={glow("from-teal-500 to-green-400")} />
                </motion.div>
              </TooltipTrigger>
              <TooltipContent side="bottom" className="rounded-xl border border-gray-200/80 bg-white px-4 py-3 shadow-xl dark:border-white/10 dark:bg-gray-900">
                <div className="space-y-1">
                  <p className="text-xs font-semibold text-gray-900 dark:text-white">Completed Tasks: {weeklyProgress.completed}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Remaining: {weeklyProgress.total - weeklyProgress.completed}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Days Left: {weeklyProgress.daysLeft}</p>
                  <p className="text-[11px] text-teal-500 font-medium">Click to view progress</p>
                </div>
              </TooltipContent>
            </Tooltip>

            {/* Current Level */}
            <Tooltip>
              <TooltipTrigger asChild>
                <motion.div
                  initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, delay: 0.4 }}
                  onClick={() => handleCardClick("/analytics")}
                  className={`${card} cursor-pointer`}>
                  <div className="flex items-start justify-between mb-3">
                    <div className="space-y-1.5"><p className="text-xs font-medium text-gray-500 dark:text-gray-400">Current Level</p><p className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white">{animLevel}</p><p className="text-[11px] text-gray-400 dark:text-gray-500">Level {level} — {levelInfo.title}</p></div>
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-pink-500 to-rose-400 shadow-lg shadow-pink-500/20"><Star className="h-4.5 w-4.5 text-white" /></div>
                  </div>
                  <Bar value={levelInfo.percentage} color="from-pink-500 to-rose-400" delay={0.6} />
                  <div className={glow("from-pink-500 to-rose-400")} />
                </motion.div>
              </TooltipTrigger>
              <TooltipContent side="bottom" className="rounded-xl border border-gray-200/80 bg-white px-4 py-3 shadow-xl dark:border-white/10 dark:bg-gray-900">
                <div className="space-y-1">
                  <p className="text-xs font-semibold text-gray-900 dark:text-white">Level {level} — {levelInfo.title}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">XP: {xp} / {levelInfo.xpForLevel + levelInfo.xpInLevel}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Progress: {levelInfo.percentage}%</p>
                  <p className="text-[11px] text-pink-500 font-medium">Click to view achievements</p>
                </div>
              </TooltipContent>
            </Tooltip>
          </div>

          {/* Row 2: AI Recs + Recent Resumes */}
          <div className="mb-6 grid grid-cols-1 gap-6 lg:grid-cols-[1fr_0.45fr]">
            {/* AI Recommendations */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, delay: 0.45 }}
              className="rounded-[18px] border border-gray-200/80 bg-white p-6 dark:border-white/[0.08] dark:bg-white/[0.03]">
              <div className="mb-5 flex items-center justify-between">
                <div><h3 className="text-base font-semibold text-gray-900 dark:text-white">AI Recommendations</h3><p className="mt-0.5 text-xs text-gray-500 dark:text-gray-400">Personalized suggestions to improve your ATS score.</p></div>
                <Link href="/recommendations" className="flex items-center gap-1 text-xs font-medium text-violet-600 transition-colors hover:text-violet-700 dark:text-violet-400 dark:hover:text-violet-300">View All <ArrowRight className="h-3.5 w-3.5" /></Link>
              </div>
              <div className="space-y-2.5">
                {recsStatus === "loading" ? (
                  [0, 1, 2].map((i) => (
                    <div key={i} className="h-[66px] animate-pulse rounded-xl bg-gray-100/80 dark:bg-white/[0.04]" />
                  ))
                ) : recsStatus === "error" ? (
                  <div className="flex flex-col items-center justify-center py-8">
                    <p className="text-sm font-medium text-gray-900 dark:text-white">Could not load recommendations</p>
                    <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">Something went wrong on our side.</p>
                    <button onClick={() => setRecsReloadKey((k) => k + 1)} className="mt-4 inline-flex items-center gap-1.5 rounded-xl border border-violet-200 bg-violet-50 px-4 py-2 text-xs font-semibold text-violet-600 transition-all hover:bg-violet-100 dark:border-violet-500/20 dark:bg-violet-500/10 dark:text-violet-400 dark:hover:bg-violet-500/20">
                      Try Again
                    </button>
                  </div>
                ) : displayRecs.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-8">
                    <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500/10 to-indigo-500/10 dark:from-violet-500/20 dark:to-indigo-500/20">
                      <Sparkles className="h-6 w-6 text-violet-500" />
                    </div>
                    <p className="text-sm font-medium text-gray-900 dark:text-white">No recommendations yet</p>
                    <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">Upload a resume to get AI-powered suggestions.</p>
                    <Link href="/upload" className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-violet-500 to-indigo-500 px-4 py-2 text-xs font-semibold text-white shadow-md shadow-violet-500/25 transition-all hover:-translate-y-0.5 hover:shadow-lg">
                      <Upload className="h-3.5 w-3.5" /> Upload Resume
                    </Link>
                  </div>
                ) : displayRecs.map((r) => (
                  <motion.div key={r.id} whileHover={{ x: 3 }}
                    className="group flex items-center gap-3.5 rounded-xl border border-gray-100 bg-gray-50/50 p-3.5 transition-all duration-300 hover:border-violet-200 hover:bg-violet-50/30 hover:shadow-md hover:shadow-violet-100/30 dark:border-white/5 dark:bg-white/[0.02] dark:hover:border-violet-500/20 dark:hover:bg-violet-500/[0.03]">
                    <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                      r.priority === "high" ? "text-red-500 bg-red-50 dark:bg-red-500/10"
                        : r.priority === "medium" ? "text-amber-500 bg-amber-50 dark:bg-amber-500/10"
                        : "text-blue-500 bg-blue-50 dark:bg-blue-500/10"
                    }`}><r.IconComponent className="h-4 w-4" /></div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-medium text-gray-900 dark:text-white">{r.title}</p>
                        <span className={`inline-flex rounded-full px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider ${
                          r.priority === "high" ? "bg-red-100 text-red-600 dark:bg-red-500/10 dark:text-red-400"
                            : r.priority === "medium" ? "bg-amber-100 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400"
                            : "bg-blue-100 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400"
                        }`}>{r.priority}</span>
                      </div>
                      <p className="mt-0.5 text-xs text-gray-500 dark:text-gray-400 truncate">{r.description}</p>
                    </div>
                    {r.actionLabel && <Link href={r.actionPath} className="shrink-0 rounded-lg border border-violet-200 bg-violet-50 px-2.5 py-1 text-[11px] font-semibold text-violet-600 transition-all hover:bg-violet-100 dark:border-violet-500/20 dark:bg-violet-500/10 dark:text-violet-400 dark:hover:bg-violet-500/20">{r.actionLabel}</Link>}
                    <ChevronRight className="h-3.5 w-3.5 shrink-0 text-gray-300 transition-all duration-300 group-hover:translate-x-0.5 group-hover:text-violet-500 dark:text-gray-600" />
                  </motion.div>
                ))}
              </div>
            </motion.div>

            {/* Recent Resumes */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, delay: 0.5 }}
              className="rounded-[18px] border border-gray-200/80 bg-white p-6 dark:border-white/[0.08] dark:bg-white/[0.03]">
              <div className="mb-5 flex items-center justify-between">
                <h3 className="text-base font-semibold text-gray-900 dark:text-white">Recent Resumes</h3>
                {serverResumes.length > 0 || resumes.length > 0 ? (
                  <Link href="/resumes" className="flex items-center gap-1 text-xs font-medium text-violet-600 transition-colors hover:text-violet-700 dark:text-violet-400 dark:hover:text-violet-300">View All <ArrowRight className="h-3.5 w-3.5" /></Link>
                ) : null}
              </div>
              {serverResumesStatus === "loading" && serverResumes.length === 0 && resumes.length === 0 ? (
                <div className="space-y-2.5">
                  {[0, 1, 2].map((i) => (
                    <div key={i} className="h-[92px] animate-pulse rounded-xl bg-gray-100/80 dark:bg-white/[0.04]" />
                  ))}
                </div>
              ) : serverResumesStatus === "error" && serverResumes.length === 0 && resumes.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-8">
                  <p className="text-sm font-medium text-gray-900 dark:text-white">Could not load your resumes</p>
                  <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">Check your connection and try again.</p>
                  <button onClick={() => setServerResumesReloadKey((k) => k + 1)} className="mt-4 inline-flex items-center gap-1.5 rounded-xl border border-violet-200 bg-violet-50 px-4 py-2 text-xs font-semibold text-violet-600 transition-all hover:bg-violet-100 dark:border-violet-500/20 dark:bg-violet-500/10 dark:text-violet-400 dark:hover:bg-violet-500/20">
                    Try Again
                  </button>
                </div>
              ) : recentResumeRows.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-8">
                  <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500/10 to-indigo-500/10 dark:from-violet-500/20 dark:to-indigo-500/20">
                    <FileText className="h-6 w-6 text-violet-500" />
                  </div>
                  <p className="text-sm font-medium text-gray-900 dark:text-white">No resumes uploaded yet</p>
                  <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">Upload your first resume to start tracking.</p>
                  <Link href="/upload" className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-violet-500 to-indigo-500 px-4 py-2 text-xs font-semibold text-white shadow-md shadow-violet-500/25 transition-all hover:-translate-y-0.5 hover:shadow-lg">
                    <Upload className="h-3.5 w-3.5" /> Upload Resume
                  </Link>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {recentResumeRows.map(r => (
                    <div key={r.id} className="group rounded-xl border border-gray-100 bg-gray-50/50 p-3.5 transition-all duration-300 hover:border-violet-200 hover:bg-violet-50/30 hover:shadow-md dark:border-white/5 dark:bg-white/[0.02] dark:hover:border-violet-500/20 dark:hover:bg-violet-500/[0.03]">
                      <div className="flex items-start gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-violet-500 to-indigo-500"><FileText className="h-4 w-4 text-white" /></div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-gray-900 dark:text-white truncate">{r.name}</p>
                          <div className="mt-1 flex items-center gap-2">
                            {r.score !== null ? (
                              <span className={`inline-flex rounded-full px-1.5 py-0.5 text-[10px] font-bold ${scoreBg(r.score)}`}>{r.score}% Match</span>
                            ) : (
                              <span className="inline-flex rounded-full bg-gray-100 px-1.5 py-0.5 text-[10px] font-bold text-gray-500 dark:bg-white/10 dark:text-gray-400">Not analyzed</span>
                            )}
                            <span className="flex items-center gap-1 text-[11px] text-gray-400 dark:text-gray-500"><Clock className="h-3 w-3" />{r.time}</span>
                          </div>
                        </div>
                      </div>
                      <div className="mt-2.5 flex justify-end">
                        {r.analyzed ? (
                          <Link href={`/analysis?resumeId=${encodeURIComponent(r.id)}`} className="flex items-center gap-1 rounded-lg bg-gray-100 px-2.5 py-1 text-[11px] font-semibold text-gray-600 transition-all hover:bg-violet-100 hover:text-violet-600 dark:bg-white/5 dark:text-gray-400 dark:hover:bg-violet-500/10 dark:hover:text-violet-400"><Eye className="h-3 w-3" />View Report</Link>
                        ) : (
                          <Link href="/upload" className="flex items-center gap-1 rounded-lg bg-violet-50 px-2.5 py-1 text-[11px] font-semibold text-violet-600 transition-all hover:bg-violet-100 dark:bg-violet-500/10 dark:text-violet-400 dark:hover:bg-violet-500/20">Analyze</Link>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          </div>

          {/* Row 3: ATS Trend + Badges */}
          <Row3ATSAndBadges badges={badgesFromStore} />

          {/* Bottom: Level Progress */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, delay: 0.65 }}
            className="rounded-[18px] border border-gray-200/80 bg-white p-6 dark:border-white/[0.08] dark:bg-white/[0.03]">
            <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-4">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500 to-purple-600 shadow-lg shadow-violet-500/25">
                  <Trophy className="h-6 w-6 text-white" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-gray-900 dark:text-white">Level {level} — {levelInfo.title} — {xp} XP Earned</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">{xpProgress.needed} XP to Level {level + 1}</p>
                </div>
              </div>
              <div className="flex flex-1 items-center gap-6 sm:max-w-md">
                <div className="flex-1">
                  <div className="mb-1 flex justify-between text-[10px] text-gray-400 dark:text-gray-500"><span>Level {level}</span><span>Level {level + 1}</span></div>
                  <Bar value={xpProgress.percentage} color="from-violet-500 to-purple-500" delay={0.7} />
                </div>
              </div>
              <div className="flex items-center gap-6 text-sm">
                <div className="flex items-center gap-2"><Calendar className="h-4 w-4 text-teal-500" /><div><p className="font-semibold text-gray-900 dark:text-white">{weeklyProgress.completed}/{weeklyProgress.total}</p><p className="text-[10px] text-gray-400 dark:text-gray-500">Weekly Goal</p></div></div>
                <div className="flex items-center gap-2"><Flame className="h-4 w-4 text-red-500" /><div><p className="font-semibold text-gray-900 dark:text-white">{streak} days</p><p className="text-[10px] text-gray-400 dark:text-gray-500">Streak</p></div></div>
              </div>
            </div>
          </motion.div>

        </div>
      </div>
    </TooltipProvider>
  )
}
