"use client"

import { useState, useMemo } from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
  Sparkles, Search, CheckCircle2, XCircle, RotateCcw, ArrowRight,
  Brain, Shield, Rocket, Target, FileText, Award, TrendingUp,
  User, MessageSquare, Briefcase, GraduationCap, Eye, Upload,
  Filter, ChevronDown,
} from "lucide-react"
import Link from "next/link"
import { useAppStore } from "@/store"
import { generateRecommendations } from "@/lib/recommendations"
import type { RecommendationPriority, RecommendationStatus, Recommendation } from "@/types"

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  Brain, Shield, Rocket, Target, FileText, Sparkles, Award, TrendingUp,
  User, MessageSquare, Briefcase, GraduationCap, Eye, CheckCircle2,
}

type PriorityFilter = "all" | RecommendationPriority
type StatusFilter = "all" | RecommendationStatus

export default function RecommendationsPage() {
  const recommendationOverrides = useAppStore((s) => s.recommendationOverrides)
  const setRecommendationOverride = useAppStore((s) => s.setRecommendationOverride)
  const clearRecommendationOverride = useAppStore((s) => s.clearRecommendationOverride)
  const atsScore = useAppStore((s) => s.atsScore)
  const resumes = useAppStore((s) => s.resumes)
  const recordActivity = useAppStore((s) => s.recordActivity)

  const [search, setSearch] = useState("")
  const [priorityFilter, setPriorityFilter] = useState<PriorityFilter>("all")
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all")
  const [showFilters, setShowFilters] = useState(false)

  const recommendations = useMemo(() => {
    const generated = generateRecommendations(atsScore, resumes[0] || null)
    return generated.map(r => ({
      ...r,
      status: (recommendationOverrides[r.id] || r.status) as Recommendation["status"],
    }))
  }, [atsScore, resumes, recommendationOverrides])

  const filtered = useMemo(() => {
    return recommendations.filter((r) => {
      if (statusFilter !== "all" && r.status !== statusFilter) return false
      if (priorityFilter !== "all" && r.priority !== priorityFilter) return false
      if (search.trim()) {
        const q = search.toLowerCase()
        return (
          r.title.toLowerCase().includes(q) ||
          r.description.toLowerCase().includes(q) ||
          r.category.toLowerCase().includes(q)
        )
      }
      return true
    })
  }, [recommendations, search, priorityFilter, statusFilter])

  const pendingCount = recommendations.filter((r) => r.status === "pending").length
  const completedCount = recommendations.filter((r) => r.status === "completed").length
  const dismissedCount = recommendations.filter((r) => r.status === "dismissed").length

  const priorityColor = (p: RecommendationPriority) =>
    p === "high"
      ? "bg-red-100 text-red-600 dark:bg-red-500/10 dark:text-red-400"
      : p === "medium"
        ? "bg-amber-100 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400"
        : "bg-blue-100 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400"

  const iconBg = (p: RecommendationPriority) =>
    p === "high"
      ? "text-red-500 bg-red-50 dark:bg-red-500/10"
      : p === "medium"
        ? "text-amber-500 bg-amber-50 dark:bg-amber-500/10"
        : "text-blue-500 bg-blue-50 dark:bg-blue-500/10"

  const statusIcon = (s: RecommendationStatus) =>
    s === "completed" ? <CheckCircle2 className="h-4 w-4 text-emerald-500" /> :
    s === "dismissed" ? <XCircle className="h-4 w-4 text-gray-400" /> :
    null

  const formatDate = (d: string) => {
    try {
      const date = new Date(d)
      const now = new Date()
      const diffMs = now.getTime() - date.getTime()
      const diffMins = Math.floor(diffMs / 60000)
      if (diffMins < 1) return "Just now"
      if (diffMins < 60) return `${diffMins}m ago`
      const diffHrs = Math.floor(diffMins / 60)
      if (diffHrs < 24) return `${diffHrs}h ago`
      const diffDays = Math.floor(diffHrs / 24)
      if (diffDays < 7) return `${diffDays}d ago`
      return date.toLocaleDateString("en-US", { month: "short", day: "numeric" })
    } catch {
      return "Unknown"
    }
  }

  return (
    <div className="relative min-h-full">
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 h-96 w-96 rounded-full bg-violet-500/[0.07] blur-3xl" />
        <div className="absolute top-1/3 -left-40 h-80 w-80 rounded-full bg-blue-500/[0.07] blur-3xl" />
      </div>

      <div className="relative mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-6"
        >
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-white">
                AI Recommendations
              </h1>
              <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                Personalized suggestions to improve your resume and ATS score.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 rounded-xl border border-gray-200/80 bg-white px-3 py-2 dark:border-white/[0.08] dark:bg-white/[0.03]">
                <Sparkles className="h-4 w-4 text-violet-500" />
                <span className="text-sm font-semibold text-gray-900 dark:text-white">{pendingCount}</span>
                <span className="text-xs text-gray-500 dark:text-gray-400">pending</span>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Stats */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
          className="mb-6 grid grid-cols-3 gap-4"
        >
          {[
            { label: "Pending", count: pendingCount, color: "text-violet-500 bg-violet-50 dark:bg-violet-500/10" },
            { label: "Completed", count: completedCount, color: "text-emerald-500 bg-emerald-50 dark:bg-emerald-500/10" },
            { label: "Dismissed", count: dismissedCount, color: "text-gray-500 bg-gray-50 dark:bg-white/[0.05]" },
          ].map((stat) => (
            <div key={stat.label} className="rounded-[18px] border border-gray-200/80 bg-white p-4 dark:border-white/[0.08] dark:bg-white/[0.03]">
              <div className="flex items-center gap-3">
                <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${stat.color}`}>
                  <span className="text-lg font-bold">{stat.count}</span>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-900 dark:text-white">{stat.label}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">recommendations</p>
                </div>
              </div>
            </div>
          ))}
        </motion.div>

        {/* Search and Filters */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.15 }}
          className="mb-6 rounded-[18px] border border-gray-200/80 bg-white p-4 dark:border-white/[0.08] dark:bg-white/[0.03]"
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search recommendations..."
                className="w-full rounded-xl border border-gray-200 bg-gray-50 py-2.5 pl-10 pr-4 text-sm text-gray-900 placeholder-gray-400 transition-colors focus:border-violet-300 focus:bg-white focus:outline-none dark:border-white/[0.08] dark:bg-white/[0.03] dark:text-white dark:placeholder-gray-500 dark:focus:border-violet-500/30"
              />
            </div>
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center gap-2 rounded-xl border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm font-medium text-gray-600 transition-all hover:border-violet-300 hover:bg-violet-50 dark:border-white/[0.08] dark:bg-white/[0.03] dark:text-gray-400 dark:hover:border-violet-500/30"
            >
              <Filter className="h-4 w-4" />
              Filters
              <ChevronDown className={`h-3.5 w-3.5 transition-transform ${showFilters ? "rotate-180" : ""}`} />
            </button>
          </div>

          <AnimatePresence>
            {showFilters && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="overflow-hidden"
              >
                <div className="mt-4 flex flex-wrap gap-4 border-t border-gray-100 pt-4 dark:border-white/5">
                  <div>
                    <p className="mb-2 text-xs font-medium text-gray-500 dark:text-gray-400">Priority</p>
                    <div className="flex gap-2">
                      {(["all", "high", "medium", "low"] as const).map((p) => (
                        <button
                          key={p}
                          onClick={() => setPriorityFilter(p)}
                          className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-all ${
                            priorityFilter === p
                              ? "bg-violet-100 text-violet-700 dark:bg-violet-500/10 dark:text-violet-400"
                              : "bg-gray-100 text-gray-600 hover:bg-gray-200 dark:bg-white/5 dark:text-gray-400 dark:hover:bg-white/10"
                          }`}
                        >
                          {p.charAt(0).toUpperCase() + p.slice(1)}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <p className="mb-2 text-xs font-medium text-gray-500 dark:text-gray-400">Status</p>
                    <div className="flex gap-2">
                      {(["all", "pending", "completed", "dismissed"] as const).map((s) => (
                        <button
                          key={s}
                          onClick={() => setStatusFilter(s)}
                          className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-all ${
                            statusFilter === s
                              ? "bg-violet-100 text-violet-700 dark:bg-violet-500/10 dark:text-violet-400"
                              : "bg-gray-100 text-gray-600 hover:bg-gray-200 dark:bg-white/5 dark:text-gray-400 dark:hover:bg-white/10"
                          }`}
                        >
                          {s.charAt(0).toUpperCase() + s.slice(1)}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Recommendations List */}
        {filtered.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.2 }}
            className="rounded-[18px] border border-gray-200/80 bg-white p-12 text-center dark:border-white/[0.08] dark:bg-white/[0.03]"
          >
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500/10 to-indigo-500/10 dark:from-violet-500/20 dark:to-indigo-500/20">
              <Sparkles className="h-7 w-7 text-violet-500" />
            </div>
            <p className="text-lg font-semibold text-gray-900 dark:text-white">No recommendations found</p>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              {recommendations.length === 0
                ? "Upload a resume to get AI-powered suggestions."
                : "Try adjusting your filters."}
            </p>
            {recommendations.length === 0 && (
              <Link
                href="/upload"
                className="mt-6 inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-violet-500 to-indigo-500 px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-violet-500/25 transition-all hover:-translate-y-0.5 hover:shadow-lg"
              >
                <Upload className="h-4 w-4" /> Upload Resume
              </Link>
            )}
          </motion.div>
        ) : (
          <div className="space-y-3">
            <AnimatePresence mode="popLayout">
              {filtered.map((rec) => {
                const IconComp = ICON_MAP[rec.icon] || Sparkles
                return (
                  <motion.div
                    key={rec.id}
                    layout
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, x: -20, transition: { duration: 0.2 } }}
                    transition={{ duration: 0.3 }}
                    className={`group relative rounded-[18px] border bg-white p-5 transition-all duration-300 hover:-translate-y-[2px] hover:shadow-xl hover:shadow-gray-200/50 dark:bg-white/[0.03] dark:hover:shadow-violet-500/5 ${
                      rec.status === "completed"
                        ? "border-emerald-200/80 dark:border-emerald-500/20"
                        : rec.status === "dismissed"
                          ? "border-gray-200/50 opacity-60 dark:border-white/[0.05]"
                          : "border-gray-200/80 dark:border-white/[0.08] dark:hover:border-white/[0.15]"
                    }`}
                  >
                    <div className="flex items-start gap-4">
                      <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${iconBg(rec.priority)}`}>
                        <IconComp className="h-5 w-5" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2.5 flex-wrap">
                          <h3 className="text-sm font-semibold text-gray-900 dark:text-white">
                            {rec.title}
                          </h3>
                          <span className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${priorityColor(rec.priority)}`}>
                            {rec.priority}
                          </span>
                          {statusIcon(rec.status)}
                          {rec.estimatedATSGain > 0 && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400">
                              <TrendingUp className="h-2.5 w-2.5" />
                              +{rec.estimatedATSGain}% ATS
                            </span>
                          )}
                        </div>
                        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                          {rec.description}
                        </p>
                        <div className="mt-2 flex items-center gap-3 text-xs text-gray-400 dark:text-gray-500">
                          <span className="capitalize">{rec.category}</span>
                          <span>·</span>
                          <span>{formatDate(rec.createdAt)}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        {rec.status === "pending" ? (
                          <>
                            <Link
                              href={rec.actionPath}
                              className="flex items-center gap-1.5 rounded-lg border border-violet-200 bg-violet-50 px-3 py-1.5 text-xs font-semibold text-violet-600 transition-all hover:bg-violet-100 dark:border-violet-500/20 dark:bg-violet-500/10 dark:text-violet-400 dark:hover:bg-violet-500/20"
                            >
                              {rec.actionLabel}
                              <ArrowRight className="h-3 w-3" />
                            </Link>
                            <button
                              onClick={() => {
                                setRecommendationOverride(rec.id, "completed")
                                recordActivity("analytics", 10)
                              }}
                              className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-500 transition-all hover:bg-emerald-100 dark:bg-emerald-500/10 dark:hover:bg-emerald-500/20"
                              title="Mark as completed"
                            >
                              <CheckCircle2 className="h-4 w-4" />
                            </button>
                            <button
                              onClick={() => {
                                setRecommendationOverride(rec.id, "dismissed")
                                recordActivity("analytics", 5)
                              }}
                              className="flex h-8 w-8 items-center justify-center rounded-lg bg-gray-100 text-gray-400 transition-all hover:bg-gray-200 dark:bg-white/5 dark:hover:bg-white/10"
                              title="Dismiss"
                            >
                              <XCircle className="h-4 w-4" />
                            </button>
                          </>
                        ) : (
                          <button
                            onClick={() => clearRecommendationOverride(rec.id)}
                            className="flex items-center gap-1.5 rounded-lg border border-gray-200 bg-gray-50 px-3 py-1.5 text-xs font-medium text-gray-600 transition-all hover:bg-gray-100 dark:border-white/[0.08] dark:bg-white/[0.03] dark:text-gray-400 dark:hover:bg-white/5"
                          >
                            <RotateCcw className="h-3 w-3" />
                            Restore
                          </button>
                        )}
                      </div>
                    </div>
                  </motion.div>
                )
              })}
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  )
}
