"use client"

import { useEffect, useRef, useState } from "react"
import { motion } from "framer-motion"
import {
  Eye,
  TrendingUp,
  Send,
  Percent,
  Clock,
  ArrowUpRight,
  ArrowDownRight,
} from "lucide-react"
import { toast } from "sonner"
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Area,
  AreaChart,
} from "recharts"
import type { AnalyticsResult, AnalyticsRange, Comparison } from "@/lib/analytics/aggregator"

const dateRangeOptions: { label: string; value: AnalyticsRange }[] = [
  { label: "7D", value: "7d" },
  { label: "30D", value: "30d" },
  { label: "90D", value: "90d" },
  { label: "1Y", value: "1y" },
]

const RANGE_SUBTITLE: Record<AnalyticsRange, string> = {
  "7d": "ATS score over the last 7 days",
  "30d": "ATS score over the last 30 days",
  "90d": "ATS score over the last 90 days",
  "1y": "ATS score over the last year",
}

const PIE_COLORS = ["#8b5cf6", "#06b6d4", "#10b981", "#f59e0b", "#ef4444"]

const stagger = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.08 },
  },
}

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] as const } },
}

function ChartTooltip({ active, payload, label }: { active?: boolean; payload?: Array<{ value: number; name: string }>; label?: string }) {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-lg border border-white/20 bg-black/80 px-3 py-2 text-xs shadow-xl backdrop-blur-md">
      <p className="mb-1 font-medium text-white">{label}</p>
      {payload.map((p, i) => (
        <p key={i} className="text-violet-400">
          {p.name}: <span className="font-semibold">{p.value}</span>
        </p>
      ))}
    </div>
  )
}

function formatComparison(change: number | null | undefined): string {
  if (change === null || change === undefined) return ""
  if (change === 0) return "0%"
  return `${change > 0 ? "+" : ""}${change}%`
}

function ComparisonLine({ comparison, emptyText }: { comparison: Comparison | null; emptyText: string }) {
  if (!comparison) {
    return <span className="text-xs font-medium text-muted-foreground">{emptyText}</span>
  }
  const Icon = comparison.direction === "down" ? ArrowDownRight : ArrowUpRight
  const colorClass =
    comparison.direction === "up" ? "text-emerald-500" : comparison.direction === "down" ? "text-red-500" : "text-muted-foreground"
  return (
    <>
      <Icon className={`h-3 w-3 ${colorClass}`} />
      <span className={`text-xs font-semibold ${colorClass}`}>{formatComparison(comparison.change)}</span>
      <span className="text-xs text-muted-foreground">{"vs last period"}</span>
    </>
  )
}

function ChartEmptyOverlay({ message }: { message: string }) {
  return (
    <div className="absolute inset-0 z-10 flex items-center justify-center">
      <p className="rounded-lg border border-white/20 bg-white/10 px-4 py-2 text-sm text-muted-foreground backdrop-blur-md dark:border-white/10 dark:bg-white/5">
        {message}
      </p>
    </div>
  )
}

export default function AnalyticsPage() {
  const [dateRange, setDateRange] = useState<AnalyticsRange>("30d")
  const [loaded, setLoaded] = useState<{ range: AnalyticsRange; data: AnalyticsResult | null } | null>(null)
  const requestIdRef = useRef(0)

  useEffect(() => {
    const requestId = ++requestIdRef.current
    let active = true
    const fetchAnalytics = async () => {
      try {
        const res = await fetch(`/api/analytics?range=${dateRange}`, { credentials: "same-origin" })
        if (!res.ok) {
          throw new Error(`Request failed with status ${res.status}`)
        }
        const result = (await res.json()) as AnalyticsResult
        if (active && requestIdRef.current === requestId) {
          setLoaded({ range: dateRange, data: result })
        }
      } catch {
        if (active && requestIdRef.current === requestId) {
          setLoaded({ range: dateRange, data: null })
          toast.error("Failed to load analytics. Please try again.")
        }
      }
    }
    fetchAnalytics()
    return () => {
      active = false
    }
  }, [dateRange])

  const data = loaded && loaded.range === dateRange ? loaded.data : null
  const isLoading = loaded === null || loaded.range !== dateRange

  const scoreTrend = data?.summary.scoreTrend ?? null
  const scoreTrendComparison = data?.comparisons.scoreTrend ?? null
  const viewsTracked = data?.capabilities.viewTracking ?? false
  const applicationsTracked = data?.capabilities.applicationTracking ?? false

  const statsRow = [
    {
      icon: Eye,
      label: "Total Views",
      value: viewsTracked && data?.summary.totalViews !== null && data?.summary.totalViews !== undefined ? data.summary.totalViews : "—",
      suffix: undefined as string | undefined,
      comparison: null as Comparison | null,
      emptyText: viewsTracked ? "No resume views yet" : "No view tracking yet",
      color: "from-blue-500 to-cyan-400",
    },
    {
      icon: TrendingUp,
      label: "Score Trend",
      value: scoreTrend !== null ? scoreTrend : "—",
      suffix: scoreTrend !== null ? "%" : undefined,
      comparison: scoreTrendComparison,
      emptyText: "No analysis data",
      color: "from-violet-500 to-purple-500",
    },
    {
      icon: Send,
      label: "Applications",
      value: applicationsTracked && data?.summary.applications !== null && data?.summary.applications !== undefined ? data.summary.applications : "—",
      suffix: undefined as string | undefined,
      comparison: null as Comparison | null,
      emptyText: applicationsTracked ? "No applications recorded" : "No application tracking yet",
      color: "from-emerald-500 to-teal-400",
    },
    {
      icon: Percent,
      label: "Interview Rate",
      value: applicationsTracked && data?.summary.interviewRate !== null && data?.summary.interviewRate !== undefined ? data.summary.interviewRate : "—",
      suffix: applicationsTracked && data?.summary.interviewRate !== null && data?.summary.interviewRate !== undefined ? "%" : undefined,
      comparison: null as Comparison | null,
      emptyText: applicationsTracked ? "No interviews recorded" : "No application tracking yet",
      color: "from-orange-500 to-amber-400",
    },
  ]

  const sectionBreakdown = data?.sectionsQuality.sections ?? []
  const scoreHistory = data?.scoreHistory ?? []
  const weeklyApps = data?.applicationsByWeek ?? []
  const hasScoreData = scoreHistory.some((point) => point.score !== null)
  const hasWeeklyApps = weeklyApps.some((week) => week.applications > 0)

  return (
    <div className="relative min-h-full">
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 h-96 w-96 rounded-full bg-violet-500/10 blur-3xl" />
        <div className="absolute top-1/3 -left-40 h-80 w-80 rounded-full bg-blue-500/10 blur-3xl" />
        <div className="absolute bottom-0 right-1/4 h-72 w-72 rounded-full bg-emerald-500/10 blur-3xl" />
      </div>

      <div className="relative mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
        >
          <div>
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              {"Analytics & Insights"}
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              {"Track your resume performance and career progress"}
            </p>
          </div>
          <div className="flex items-center gap-1.5 rounded-xl border border-white/20 bg-white/10 p-1 backdrop-blur-md dark:border-white/10 dark:bg-white/5">
            <Clock className="ml-2 h-4 w-4 text-muted-foreground" />
            {dateRangeOptions.map((opt) => (
              <button
                key={opt.value}
                onClick={() => setDateRange(opt.value)}
                disabled={isLoading}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all disabled:cursor-not-allowed disabled:opacity-50 ${
                  dateRange === opt.value
                    ? "bg-violet-500/20 text-violet-400 shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </motion.div>

        <div className={`transition-opacity duration-300 ${isLoading ? "pointer-events-none opacity-50" : "opacity-100"}`}>
        <motion.div
          variants={stagger}
          initial="hidden"
          animate="show"
          className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
        >
          {statsRow.map((stat) => (
            <motion.div
              key={stat.label}
              variants={fadeUp}
              className="group relative overflow-hidden rounded-2xl border border-white/20 bg-white/10 p-6 backdrop-blur-md transition-all duration-300 hover:border-white/30 hover:bg-white/15 dark:border-white/10 dark:bg-white/5"
            >
              <div className="relative flex items-start justify-between">
                <div className="space-y-2">
                  <p className="text-sm font-medium text-muted-foreground">{stat.label}</p>
                  <div className="flex items-baseline gap-1">
                    <span className="text-3xl font-bold tracking-tight">{stat.value}</span>
                    {stat.suffix && (
                      <span className="text-lg font-medium text-muted-foreground">{stat.suffix}</span>
                    )}
                  </div>
                  <div className="flex items-center gap-1">
                    <ComparisonLine comparison={stat.comparison} emptyText={stat.emptyText} />
                  </div>
                </div>
                <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br shadow-lg ${stat.color}`}>
                  <stat.icon className="h-6 w-6 text-white" />
                </div>
              </div>
              <div className={`absolute -bottom-8 -right-8 h-24 w-24 rounded-full bg-gradient-to-br opacity-10 blur-2xl ${stat.color}`} />
            </motion.div>
          ))}
        </motion.div>

        <motion.div
          variants={stagger}
          initial="hidden"
          animate="show"
          className="grid grid-cols-1 gap-6 lg:grid-cols-3"
        >
          <motion.div variants={fadeUp} className="lg:col-span-2">
            <div className="overflow-hidden rounded-2xl border border-white/20 bg-white/10 p-6 backdrop-blur-md dark:border-white/10 dark:bg-white/5">
              <div className="mb-4">
                <h3 className="text-lg font-semibold">{"Score History"}</h3>
                <p className="text-sm text-muted-foreground">{RANGE_SUBTITLE[dateRange]}</p>
              </div>
              <div className="relative h-[320px] w-full">
                {!isLoading && !hasScoreData && <ChartEmptyOverlay message="No analysis data for this period" />}
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={scoreHistory} margin={{ top: 10, right: 20, left: 0, bottom: 5 }}>
                    <defs>
                      <linearGradient id="scoreGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#8b5cf6" stopOpacity={0.35} />
                        <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" vertical={false} />
                    <XAxis dataKey="date" tick={{ fill: "#71717a", fontSize: 11 }} axisLine={{ stroke: "rgba(255,255,255,0.06)" }} tickLine={false} />
                    <YAxis domain={[0, 100]} tick={{ fill: "#71717a", fontSize: 11 }} axisLine={false} tickLine={false} width={35} />
                    <Tooltip content={<ChartTooltip />} />
                    <Area connectNulls={false} type="monotone" dataKey="score" name={"Score"} stroke="#8b5cf6" strokeWidth={2.5} fill="url(#scoreGrad)" dot={{ r: 3, fill: "#8b5cf6", stroke: "#000", strokeWidth: 2 }} activeDot={{ r: 6, fill: "#8b5cf6", stroke: "#fff", strokeWidth: 2 }} animationDuration={1200} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          </motion.div>

          <motion.div variants={fadeUp}>
            <div className="overflow-hidden rounded-2xl border border-white/20 bg-white/10 p-6 backdrop-blur-md dark:border-white/10 dark:bg-white/5">
              <div className="mb-4">
                <h3 className="text-lg font-semibold">{"Sections Quality"}</h3>
                <p className="text-sm text-muted-foreground">{"Resume content breakdown"}</p>
              </div>
              <div className="relative h-[320px] w-full">
                {!isLoading && sectionBreakdown.length === 0 && <ChartEmptyOverlay message="No analysis data for this period" />}
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={sectionBreakdown}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={100}
                      paddingAngle={4}
                      dataKey="value"
                      animationDuration={1200}
                    >
                      {sectionBreakdown.map((_, i) => (
                        <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} fillOpacity={0.85} />
                      ))}
                    </Pie>
                    <Tooltip
                      content={({ active, payload }) => {
                        if (!active || !payload?.length) return null
                        const d = payload[0]
                        return (
                          <div className="rounded-lg border border-white/20 bg-black/80 px-3 py-2 text-xs shadow-xl backdrop-blur-md">
                            <p className="font-medium text-white">{d.name}</p>
                            <p className="text-violet-400">
                              {"Value:"} <span className="font-semibold">{d.value}%</span>
                            </p>
                          </div>
                        )
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="mt-2 flex flex-wrap justify-center gap-3">
                {sectionBreakdown.map((s, i) => (
                  <div key={s.name} className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: PIE_COLORS[i] }} />
                    {s.name}
                  </div>
                ))}
              </div>
            </div>
          </motion.div>

          <motion.div variants={fadeUp} className="lg:col-span-3">
            <div className="overflow-hidden rounded-2xl border border-white/20 bg-white/10 p-6 backdrop-blur-md dark:border-white/10 dark:bg-white/5">
              <div className="mb-4">
                <h3 className="text-lg font-semibold">{"Applications Per Week"}</h3>
                <p className="text-sm text-muted-foreground">{"Weekly applications and interviews"}</p>
              </div>
              <div className="relative h-[300px] w-full">
                {!isLoading && (!applicationsTracked || !hasWeeklyApps) && (
                  <ChartEmptyOverlay
                    message={
                      applicationsTracked
                        ? "No applications recorded for this period"
                        : "Application tracking is not available yet"
                    }
                  />
                )}
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={weeklyApps} margin={{ top: 10, right: 20, left: 0, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" vertical={false} />
                    <XAxis dataKey="period" tick={{ fill: "#71717a", fontSize: 11 }} axisLine={{ stroke: "rgba(255,255,255,0.06)" }} tickLine={false} />
                    <YAxis tick={{ fill: "#71717a", fontSize: 11 }} axisLine={false} tickLine={false} width={30} allowDecimals={false} />
                    <Tooltip content={<ChartTooltip />} />
                    <Bar dataKey="applications" name={"Applications"} radius={[6, 6, 0, 0]} fill="#8b5cf6" fillOpacity={0.8} animationDuration={1000} />
                    <Bar dataKey="interviews" name={"Interviews"} radius={[6, 6, 0, 0]} fill="#10b981" fillOpacity={0.8} animationDuration={1000} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </motion.div>
        </motion.div>
        </div>
      </div>
    </div>
  )
}
