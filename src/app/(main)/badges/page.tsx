"use client"

import { useState, useMemo } from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
  Sparkles, Search, Filter, ChevronDown, Check, Lock,
  Trophy, ArrowRight,
} from "lucide-react"
import { useAppStore } from "@/store"
import type { BadgeWithStatus } from "@/lib/badges"

type StatusFilter = "all" | "unlocked" | "locked"
type SortKey = "newest" | "name" | "xp"

export default function BadgesPage() {
  const badges = useAppStore((s) => s.getAllBadges)
  const allBadges = useMemo(() => badges(), [badges])

  const [search, setSearch] = useState("")
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all")
  const [sortKey, setSortKey] = useState<SortKey>("newest")
  const [showFilters, setShowFilters] = useState(false)

  const unlockedCount = allBadges.filter(b => b.isUnlocked).length
  const total = allBadges.length
  const completionPct = total > 0 ? Math.round((unlockedCount / total) * 100) : 0

  const filtered = useMemo(() => {
    let result = [...allBadges]

    if (search.trim()) {
      const q = search.toLowerCase()
      result = result.filter(b =>
        b.name.toLowerCase().includes(q) ||
        b.description.toLowerCase().includes(q)
      )
    }

    if (statusFilter === "unlocked") result = result.filter(b => b.isUnlocked)
    else if (statusFilter === "locked") result = result.filter(b => !b.isUnlocked)

    result.sort((a, b) => {
      switch (sortKey) {
        case "newest":
          if (a.isUnlocked && b.isUnlocked) {
            return (b.unlockedAt || "").localeCompare(a.unlockedAt || "")
          }
          if (a.isUnlocked !== b.isUnlocked) return a.isUnlocked ? -1 : 1
          return 0
        case "name":
          return a.name.localeCompare(b.name)
        case "xp":
          return b.xpReward - a.xpReward
        default:
          return 0
      }
    })

    return result
  }, [allBadges, search, statusFilter, sortKey])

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
                Badges & Achievements
              </h1>
              <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                Track your accomplishments and earn rewards as you progress.
              </p>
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
            { label: "Unlocked", count: unlockedCount, color: "text-emerald-500 bg-emerald-50 dark:bg-emerald-500/10" },
            { label: "Locked", count: total - unlockedCount, color: "text-gray-500 bg-gray-50 dark:bg-white/[0.05]" },
            { label: "Completion", count: `${completionPct}%`, color: "text-violet-500 bg-violet-50 dark:bg-violet-500/10" },
          ].map((stat) => (
            <div key={stat.label} className="rounded-[18px] border border-gray-200/80 bg-white p-4 dark:border-white/[0.08] dark:bg-white/[0.03]">
              <div className="flex items-center gap-3">
                <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${stat.color}`}>
                  <span className="text-lg font-bold">{typeof stat.count === "number" ? stat.count : stat.count}</span>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-900 dark:text-white">{stat.label}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">{stat.label === "Completion" ? "complete" : "badges"}</p>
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
                placeholder="Search badges..."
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
                    <p className="mb-2 text-xs font-medium text-gray-500 dark:text-gray-400">Status</p>
                    <div className="flex gap-2">
                      {(["all", "unlocked", "locked"] as const).map((s) => (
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
                  <div>
                    <p className="mb-2 text-xs font-medium text-gray-500 dark:text-gray-400">Sort By</p>
                    <div className="flex gap-2">
                      {([{ key: "newest", label: "Newest" }, { key: "name", label: "Name" }, { key: "xp", label: "XP Reward" }] as const).map((opt) => (
                        <button
                          key={opt.key}
                          onClick={() => setSortKey(opt.key)}
                          className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-all ${
                            sortKey === opt.key
                              ? "bg-violet-100 text-violet-700 dark:bg-violet-500/10 dark:text-violet-400"
                              : "bg-gray-100 text-gray-600 hover:bg-gray-200 dark:bg-white/5 dark:text-gray-400 dark:hover:bg-white/10"
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Badges Grid */}
        {filtered.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.2 }}
            className="rounded-[18px] border border-gray-200/80 bg-white p-12 text-center dark:border-white/[0.08] dark:bg-white/[0.03]"
          >
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500/10 to-indigo-500/10 dark:from-violet-500/20 dark:to-indigo-500/20">
              <Trophy className="h-7 w-7 text-violet-500" />
            </div>
            <p className="text-lg font-semibold text-gray-900 dark:text-white">No badges found</p>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Try adjusting your search or filters.</p>
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <AnimatePresence mode="popLayout">
              {filtered.map((badge) => (
                <BadgeCard key={badge.id} badge={badge} />
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  )
}

function BadgeCard({ badge }: { badge: BadgeWithStatus }) {
  const progressPct = badge.progress.required > 0
    ? Math.min(100, Math.round((badge.progress.current / badge.progress.required) * 100))
    : 0

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: -20, transition: { duration: 0.2 } }}
      transition={{ duration: 0.3 }}
      className={`group relative rounded-[18px] border bg-white p-5 transition-all duration-300 hover:-translate-y-[2px] hover:shadow-xl hover:shadow-gray-200/50 dark:bg-white/[0.03] dark:hover:shadow-violet-500/5 ${
        badge.isUnlocked
          ? "border-violet-200/80 dark:border-violet-500/20"
          : "border-gray-200/80 dark:border-white/[0.08]"
      }`}
    >
      {/* Status indicator */}
      {badge.isUnlocked ? (
        <div className="absolute -right-1 -top-1 flex h-6 w-6 items-center justify-center rounded-full bg-emerald-500 shadow-md shadow-emerald-500/30">
          <Check className="h-3.5 w-3.5 text-white" strokeWidth={3} />
        </div>
      ) : (
        <div className="absolute -right-1 -top-1 flex h-6 w-6 items-center justify-center rounded-full bg-gray-300 dark:bg-gray-600">
          <Lock className="h-3 w-3 text-white" strokeWidth={3} />
        </div>
      )}

      <div className="flex items-start gap-4">
        <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-2xl transition-all duration-300 ${
          badge.isUnlocked
            ? "bg-gradient-to-br from-violet-100 to-indigo-100 shadow-sm dark:from-violet-500/15 dark:to-indigo-500/15"
            : "bg-gray-200 dark:bg-white/5 grayscale"
        }`}>
          {badge.icon}
        </div>
        <div className="flex-1 min-w-0">
          <h3 className={`text-sm font-semibold ${badge.isUnlocked ? "text-gray-900 dark:text-white" : "text-gray-400 dark:text-gray-600"}`}>
            {badge.name}
          </h3>
          <p className="mt-0.5 text-xs text-gray-500 dark:text-gray-400">
            {badge.description}
          </p>
        </div>
      </div>

      {/* XP Reward */}
      <div className={`mt-3 flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[11px] font-semibold ${
        badge.isUnlocked
          ? "bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400"
          : "bg-gray-100 text-gray-400 dark:bg-white/5 dark:text-gray-600"
      }`}>
        <Sparkles className="h-3 w-3" />
        +{badge.xpReward} XP
      </div>

      {/* Progress */}
      <div className="mt-3">
        <div className="flex items-center justify-between text-[10px]">
          <span className={badge.isUnlocked ? "text-emerald-600 dark:text-emerald-400" : "text-gray-400 dark:text-gray-500"}>
            {badge.isUnlocked ? "Unlocked" : `${badge.progress.current} / ${badge.progress.required}`}
          </span>
          <span className="text-gray-400 dark:text-gray-500">{progressPct}%</span>
        </div>
        {!badge.isUnlocked && (
          <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-gray-200/80 dark:bg-white/10">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${progressPct}%` }}
              transition={{ duration: 0.8, ease: "easeOut" }}
              className="h-full rounded-full bg-gradient-to-r from-violet-500 to-indigo-500"
            />
          </div>
        )}
      </div>

      {/* Unlock date */}
      {badge.isUnlocked && badge.unlockedAt && (
        <p className="mt-2 text-[10px] text-gray-400 dark:text-gray-500">
          Earned {(() => { try { return new Date(badge.unlockedAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) } catch { return "" } })()}
        </p>
      )}
    </motion.div>
  )
}
