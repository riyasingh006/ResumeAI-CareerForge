"use client"

import { useState, useMemo, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
  FileText, Search, ArrowUpDown, Eye, Download, Trash2,
  Pencil, Upload, Clock, ChevronLeft, ChevronRight, ArrowLeft, Copy, MoreHorizontal,
  Share2, Link2, Lock, Globe,
} from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { useAppStore } from "@/store"
import type { ResumeListItem } from "@/lib/resumes/types"
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

type SortKey = "newest" | "oldest" | "highest" | "lowest" | "alpha"
const PAGE_SIZE = 9

export default function AllResumesPage() {
  const resumes = useAppStore((s) => s.resumes)
  const removeResume = useAppStore((s) => s.removeResume)
  const renameResume = useAppStore((s) => s.renameResume)
  const addResume = useAppStore((s) => s.addResume)
  const router = useRouter()

  const [search, setSearch] = useState("")
  const [sort, setSort] = useState<SortKey>("newest")
  const [page, setPage] = useState(1)
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [renameId, setRenameId] = useState<string | null>(null)
  const [renameValue, setRenameValue] = useState("")
  const [openMenuId, setOpenMenuId] = useState<string | null>(null)
  const [serverScores, setServerScores] = useState<Record<string, { score: number; createdAt: string }>>({})
  const [shareState, setShareState] = useState<Record<string, { isPublic: boolean; shareToken: string | null }>>({})
  const [sharingId, setSharingId] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    fetch("/api/resumes")
      .then(async (res) => {
        if (!res.ok) return
        const json = await res.json()
        if (!cancelled && Array.isArray(json?.data)) {
          const map: Record<string, { score: number; createdAt: string }> = {}
          const sharing: Record<string, { isPublic: boolean; shareToken: string | null }> = {}
          for (const item of json.data as ResumeListItem[]) {
            if (item.latestAnalysis) {
              map[item.id] = {
                score: Math.round(item.latestAnalysis.overallScore),
                createdAt: item.latestAnalysis.createdAt,
              }
            }
            sharing[item.id] = { isPublic: item.isPublic, shareToken: item.shareToken }
          }
          setServerScores(map)
          setShareState(sharing)
        }
      })
      .catch(() => undefined)
    return () => { cancelled = true }
  }, [])

  const sorted = useMemo(() => {
    const filtered = resumes.filter((r) => {
      if (!search.trim()) return true
      const q = search.toLowerCase()
      return (
        (r.fileName || "").toLowerCase().includes(q) ||
        (r.personalInfo?.name || "").toLowerCase().includes(q) ||
        (r.personalInfo?.summary || "").toLowerCase().includes(q)
      )
    })
    const arr = [...filtered]
    switch (sort) {
      case "newest":
        return arr.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      case "oldest":
        return arr.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime())
      case "highest":
        return arr.sort((a, b) => (serverScores[b.id]?.score ?? -1) - (serverScores[a.id]?.score ?? -1))
      case "lowest":
        return arr.sort((a, b) => (serverScores[a.id]?.score ?? -1) - (serverScores[b.id]?.score ?? -1))
      case "alpha":
        return arr.sort((a, b) => (a.fileName || "").localeCompare(b.fileName || ""))
      default:
        return arr
    }
  }, [resumes, search, sort, serverScores])

  const totalPages = Math.max(1, Math.ceil(sorted.length / PAGE_SIZE))
  const paginated = sorted.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  const scoreBg = (s: number) =>
    s >= 90
      ? "bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400"
      : s >= 75
        ? "bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400"
        : s >= 60
          ? "bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400"
          : "bg-red-50 text-red-600 dark:bg-red-500/10 dark:text-red-400"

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
      return date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
    } catch {
      return "Unknown"
    }
  }

  const handleDelete = () => {
    if (deleteId) {
      removeResume(deleteId)
      fetch(`/api/resumes/${encodeURIComponent(deleteId)}`, { method: "DELETE" }).catch(() => undefined)
      setDeleteId(null)
    }
  }

  const handleRename = () => {
    if (renameId && renameValue.trim()) {
      renameResume(renameId, renameValue.trim())
      fetch(`/api/resumes/${encodeURIComponent(renameId)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fileName: renameValue.trim() }),
      }).catch(() => undefined)
      setRenameId(null)
      setRenameValue("")
    }
  }

  const handleDuplicate = (id: string) => {
    const original = resumes.find((r) => r.id === id)
    if (original) {
      const duplicate = {
        ...original,
        id: `${original.id}-${crypto.randomUUID()}`,
        fileName: `${original.fileName?.replace(/\.[^/.]+$/, "") || "Resume"} (Copy).${original.fileName?.split(".").pop() || "pdf"}`,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }
      addResume(duplicate)
    }
    setOpenMenuId(null)
  }

  const handleDownload = (r: typeof resumes[0]) => {
    const text = [
      r.personalInfo?.name && `Name: ${r.personalInfo.name}`,
      r.personalInfo?.email && `Email: ${r.personalInfo.email}`,
      r.personalInfo?.phone && `Phone: ${r.personalInfo.phone}`,
      r.personalInfo?.summary && `\nSummary:\n${r.personalInfo.summary}`,
      r.experience?.length > 0 && `\nExperience:\n${r.experience.map((e) => `${e.position} at ${e.company} (${e.startDate} - ${e.endDate})`).join("\n")}`,
      r.education?.length > 0 && `\nEducation:\n${r.education.map((e) => `${e.degree} in ${e.field} - ${e.institution}`).join("\n")}`,
      r.skills?.length > 0 && `\nSkills:\n${r.skills.map((s) => `${s.category}: ${s.skills.map((sk) => sk.name).join(", ")}`).join("\n")}`,
      r.rawText && `\nFull Text:\n${r.rawText}`,
    ]
      .filter(Boolean)
      .join("\n")

    const blob = new Blob([text], { type: "text/plain" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = r.fileName?.replace(/\.[^/.]+$/, ".txt") || "resume.txt"
    a.click()
    URL.revokeObjectURL(url)
    setOpenMenuId(null)
  }

  const handleViewReport = (id: string) => {
    router.push(`/analysis?resumeId=${encodeURIComponent(id)}`)
  }

  const handleToggleShare = async (id: string) => {
    const nextPublic = !shareState[id]?.isPublic
    setSharingId(id)
    setOpenMenuId(null)
    try {
      const res = await fetch(`/api/resumes/${encodeURIComponent(id)}/share`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isPublic: nextPublic }),
      })
      if (!res.ok) throw new Error(`Request failed with status ${res.status}`)
      const json = await res.json()
      const data = json?.data as { isPublic: boolean; shareToken: string | null }
      setShareState((prev) => ({ ...prev, [id]: { isPublic: data.isPublic, shareToken: data.shareToken } }))
      toast.success(nextPublic ? "Resume is now publicly shareable." : "Public sharing disabled.")
    } catch {
      toast.error("Failed to update sharing. Please try again.")
    } finally {
      setSharingId(null)
    }
  }

  const handleCopyShareLink = async (id: string) => {
    const token = shareState[id]?.shareToken
    setOpenMenuId(null)
    if (!token) {
      toast.error("Enable sharing first to copy a link.")
      return
    }
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/share/${token}`)
      toast.success("Share link copied to clipboard.")
    } catch {
      toast.error(`Share link: ${window.location.origin}/share/${token}`)
    }
  }

  if (resumes.length === 0) {
    return (
      <div className="relative min-h-full">
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute -top-40 -right-40 h-96 w-96 rounded-full bg-violet-500/[0.07] blur-3xl" />
          <div className="absolute top-1/3 -left-40 h-80 w-80 rounded-full bg-blue-500/[0.07] blur-3xl" />
        </div>
        <div className="relative mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="mb-6 flex items-center gap-3">
            <Link href="/dashboard" className="flex h-8 w-8 items-center justify-center rounded-lg border border-gray-200/80 bg-white transition-all hover:border-violet-300 hover:bg-violet-50 dark:border-white/[0.08] dark:bg-white/[0.03] dark:hover:border-violet-500/30">
              <ArrowLeft className="h-4 w-4 text-gray-500 dark:text-gray-400" />
            </Link>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-gray-900 sm:text-2xl dark:text-white">My Resumes</h1>
              <p className="text-sm text-gray-500 dark:text-gray-400">Manage all your uploaded resumes</p>
            </div>
          </div>
          <div className="flex flex-col items-center justify-center rounded-[18px] border border-gray-200/80 bg-white px-6 py-16 dark:border-white/[0.08] dark:bg-white/[0.03]">
            <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500/10 to-indigo-500/10 dark:from-violet-500/20 dark:to-indigo-500/20">
              <FileText className="h-7 w-7 text-violet-500" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">No resumes uploaded yet</h3>
            <p className="mt-1 max-w-sm text-center text-sm text-gray-500 dark:text-gray-400">Upload your first resume to start tracking your ATS score and improving your applications.</p>
            <Link href="/upload" className="mt-6 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-500 to-indigo-500 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-violet-500/25 transition-all hover:-translate-y-0.5 hover:shadow-xl hover:shadow-violet-500/30">
              <Upload className="h-4 w-4" />
              Upload Resume
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="relative min-h-full">
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 h-96 w-96 rounded-full bg-violet-500/[0.07] blur-3xl" />
        <div className="absolute top-1/3 -left-40 h-80 w-80 rounded-full bg-blue-500/[0.07] blur-3xl" />
      </div>
      <div className="relative mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">

        {/* Header */}
        <motion.div initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="mb-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <Link href="/dashboard" className="flex h-8 w-8 items-center justify-center rounded-lg border border-gray-200/80 bg-white transition-all hover:border-violet-300 hover:bg-violet-50 dark:border-white/[0.08] dark:bg-white/[0.03] dark:hover:border-violet-500/30">
                <ArrowLeft className="h-4 w-4 text-gray-500 dark:text-gray-400" />
              </Link>
              <div>
                <h1 className="text-xl font-bold tracking-tight text-gray-900 sm:text-2xl dark:text-white">My Resumes</h1>
                <p className="text-sm text-gray-500 dark:text-gray-400">{sorted.length} resume{sorted.length !== 1 ? "s" : ""} uploaded</p>
              </div>
            </div>
            <Link href="/upload" className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-500 to-indigo-500 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-violet-500/25 transition-all hover:-translate-y-0.5 hover:shadow-xl">
              <Upload className="h-4 w-4" />
              Upload New
            </Link>
          </div>
        </motion.div>

        {/* Search & Sort */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.1 }} className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400 dark:text-gray-500" />
            <input
              type="text"
              placeholder="Search resumes..."
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1) }}
              className="w-full rounded-xl border border-gray-200/80 bg-white py-2.5 pl-10 pr-4 text-sm text-gray-900 placeholder-gray-400 transition-all focus:border-violet-400 focus:outline-none focus:ring-2 focus:ring-violet-500/20 dark:border-white/[0.08] dark:bg-white/[0.03] dark:text-white dark:placeholder-gray-500 dark:focus:border-violet-500/40"
            />
          </div>
          <div className="flex items-center gap-2">
            <ArrowUpDown className="h-4 w-4 text-gray-400 dark:text-gray-500" />
            <select
              value={sort}
              onChange={(e) => { setSort(e.target.value as SortKey); setPage(1) }}
              className="rounded-xl border border-gray-200/80 bg-white px-3 py-2.5 text-sm text-gray-700 transition-all focus:border-violet-400 focus:outline-none focus:ring-2 focus:ring-violet-500/20 dark:border-white/[0.08] dark:bg-white/[0.03] dark:text-gray-300 dark:focus:border-violet-500/40"
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
              <option value="highest">Highest ATS</option>
              <option value="lowest">Lowest ATS</option>
              <option value="alpha">Alphabetical</option>
            </select>
          </div>
        </motion.div>

        {/* Resume Grid */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {paginated.map((r, i) => (
              <motion.div
                key={r.id}
                layout
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.3, delay: i * 0.04 }}
                className="group relative overflow-hidden rounded-[18px] border border-gray-200/80 bg-white p-5 transition-all duration-[250ms] ease-out hover:-translate-y-[2px] hover:shadow-xl hover:shadow-gray-200/50 dark:border-white/[0.08] dark:bg-white/[0.03] dark:hover:shadow-violet-500/5 dark:hover:border-white/[0.15]"
              >
                {/* Card Header */}
                <div className="mb-4 flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-indigo-500 shadow-lg shadow-violet-500/20">
                      <FileText className="h-4.5 w-4.5 text-white" />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-gray-900 dark:text-white">{r.fileName || "Untitled Resume"}</p>
                      <p className="mt-0.5 flex items-center gap-1 text-[11px] text-gray-400 dark:text-gray-500">
                        <Clock className="h-3 w-3" />
                        {formatDate(r.createdAt)}
                      </p>
                    </div>
                  </div>
                  <div className="relative">
                    <button
                      onClick={() => setOpenMenuId(openMenuId === r.id ? null : r.id)}
                      className="flex h-7 w-7 items-center justify-center rounded-lg text-gray-400 transition-all hover:bg-gray-100 hover:text-gray-600 dark:hover:bg-white/5 dark:hover:text-gray-300"
                    >
                      <MoreHorizontal className="h-4 w-4" />
                    </button>
                    {openMenuId === r.id && (
                      <>
                        <div className="fixed inset-0 z-40" onClick={() => setOpenMenuId(null)} />
                        <div className="absolute right-0 top-full z-50 mt-1 w-44 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-xl dark:border-white/10 dark:bg-gray-900">
                          <button onClick={() => { setRenameId(r.id); setRenameValue(r.fileName || ""); setOpenMenuId(null) }} className="flex w-full items-center gap-2 px-3 py-2.5 text-xs font-medium text-gray-600 transition-colors hover:bg-gray-50 dark:text-gray-400 dark:hover:bg-white/5">
                            <Pencil className="h-3.5 w-3.5" /> Rename
                          </button>
                          <button onClick={() => handleDuplicate(r.id)} className="flex w-full items-center gap-2 px-3 py-2.5 text-xs font-medium text-gray-600 transition-colors hover:bg-gray-50 dark:text-gray-400 dark:hover:bg-white/5">
                            <Copy className="h-3.5 w-3.5" /> Duplicate
                          </button>
                          <button onClick={() => handleDownload(r)} className="flex w-full items-center gap-2 px-3 py-2.5 text-xs font-medium text-gray-600 transition-colors hover:bg-gray-50 dark:text-gray-400 dark:hover:bg-white/5">
                            <Download className="h-3.5 w-3.5" /> Download
                          </button>
                          {shareState[r.id]?.isPublic && (
                            <button onClick={() => handleCopyShareLink(r.id)} className="flex w-full items-center gap-2 px-3 py-2.5 text-xs font-medium text-gray-600 transition-colors hover:bg-gray-50 dark:text-gray-400 dark:hover:bg-white/5">
                              <Link2 className="h-3.5 w-3.5" /> Copy share link
                            </button>
                          )}
                          <button onClick={() => handleToggleShare(r.id)} disabled={sharingId === r.id} className="flex w-full items-center gap-2 px-3 py-2.5 text-xs font-medium text-gray-600 transition-colors hover:bg-gray-50 disabled:opacity-50 dark:text-gray-400 dark:hover:bg-white/5">
                            {shareState[r.id]?.isPublic ? (
                              <><Lock className="h-3.5 w-3.5" /> Stop sharing</>
                            ) : (
                              <><Share2 className="h-3.5 w-3.5" /> Share publicly</>
                            )}
                          </button>
                          <div className="border-t border-gray-100 dark:border-white/5" />
                          <button onClick={() => { setDeleteId(r.id); setOpenMenuId(null) }} className="flex w-full items-center gap-2 px-3 py-2.5 text-xs font-medium text-red-500 transition-colors hover:bg-red-50 dark:hover:bg-red-500/5">
                            <Trash2 className="h-3.5 w-3.5" /> Delete
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                </div>

                {/* Score */}
                <div className="mb-4 flex items-center gap-2">
                  <span className={`inline-flex rounded-full px-2 py-0.5 text-[11px] font-bold ${scoreBg(serverScores[r.id]?.score ?? 0)}`}>
                    {serverScores[r.id]?.score ?? 0}% ATS
                  </span>
                  {shareState[r.id]?.isPublic && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-violet-50 px-2 py-0.5 text-[11px] font-semibold text-violet-600 dark:bg-violet-500/10 dark:text-violet-400">
                      <Globe className="h-3 w-3" /> Public
                    </span>
                  )}
                  {r.personalInfo?.name && (
                    <span className="text-[11px] text-gray-400 dark:text-gray-500 truncate">{r.personalInfo.name}</span>
                  )}
                </div>

                {/* Skills preview */}
                {r.skills && r.skills.length > 0 && (
                  <div className="mb-4 flex flex-wrap gap-1">
                    {r.skills.slice(0, 2).map((cat) =>
                      cat.skills.slice(0, 3).map((sk) => (
                        <span key={sk.name} className="rounded-md bg-gray-100 px-1.5 py-0.5 text-[9px] font-medium text-gray-600 dark:bg-white/5 dark:text-gray-400">{sk.name}</span>
                      ))
                    )}
                    {r.skills.reduce((acc, cat) => acc + cat.skills.length, 0) > 6 && (
                      <span className="rounded-md bg-gray-100 px-1.5 py-0.5 text-[9px] font-medium text-gray-500 dark:bg-white/5 dark:text-gray-500">+{r.skills.reduce((acc, cat) => acc + cat.skills.length, 0) - 6}</span>
                    )}
                  </div>
                )}

                {/* Actions */}
                <div className="flex items-center gap-2">
                  <button onClick={() => handleViewReport(r.id)} className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-gray-200/80 bg-gray-50 px-3 py-2 text-[11px] font-semibold text-gray-600 transition-all hover:border-violet-300 hover:bg-violet-50 hover:text-violet-600 dark:border-white/[0.08] dark:bg-white/[0.03] dark:text-gray-400 dark:hover:border-violet-500/30 dark:hover:bg-violet-500/5 dark:hover:text-violet-400">
                    <Eye className="h-3 w-3" /> View Report
                  </button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }} className="mt-6 flex items-center justify-center gap-2">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-gray-200/80 bg-white text-gray-500 transition-all hover:border-violet-300 hover:bg-violet-50 disabled:opacity-40 dark:border-white/[0.08] dark:bg-white/[0.03] dark:text-gray-400 dark:hover:border-violet-500/30"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
              <button
                key={p}
                onClick={() => setPage(p)}
                className={`flex h-8 w-8 items-center justify-center rounded-lg text-xs font-semibold transition-all ${
                  p === page
                    ? "bg-gradient-to-r from-violet-500 to-indigo-500 text-white shadow-md shadow-violet-500/25"
                    : "border border-gray-200/80 bg-white text-gray-500 hover:border-violet-300 hover:bg-violet-50 dark:border-white/[0.08] dark:bg-white/[0.03] dark:text-gray-400 dark:hover:border-violet-500/30"
                }`}
              >
                {p}
              </button>
            ))}
            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-gray-200/80 bg-white text-gray-500 transition-all hover:border-violet-300 hover:bg-violet-50 disabled:opacity-40 dark:border-white/[0.08] dark:bg-white/[0.03] dark:text-gray-400 dark:hover:border-violet-500/30"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </motion.div>
        )}
      </div>

      {/* Delete Dialog */}
      <Dialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <DialogContent className="rounded-2xl border-gray-200/80 bg-white dark:border-white/[0.08] dark:bg-gray-950">
          <DialogHeader>
            <DialogTitle className="text-gray-900 dark:text-white">Delete Resume</DialogTitle>
            <DialogDescription className="text-gray-500 dark:text-gray-400">
              This action cannot be undone. The resume will be permanently removed from your account.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 sm:gap-0">
            <Button variant="outline" onClick={() => setDeleteId(null)} className="border-gray-200/80 bg-white text-gray-700 hover:bg-gray-50 dark:border-white/[0.08] dark:bg-white/[0.03] dark:text-gray-300">Cancel</Button>
            <Button onClick={handleDelete} className="bg-red-500 text-white hover:bg-red-600">Delete</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Rename Dialog */}
      <Dialog open={!!renameId} onOpenChange={() => { setRenameId(null); setRenameValue("") }}>
        <DialogContent className="rounded-2xl border-gray-200/80 bg-white dark:border-white/[0.08] dark:bg-gray-950">
          <DialogHeader>
            <DialogTitle className="text-gray-900 dark:text-white">Rename Resume</DialogTitle>
            <DialogDescription className="text-gray-500 dark:text-gray-400">
              Enter a new name for this resume.
            </DialogDescription>
          </DialogHeader>
          <div className="py-2">
            <Label htmlFor="rename" className="text-gray-700 dark:text-gray-300">File name</Label>
            <Input
              id="rename"
              value={renameValue}
              onChange={(e) => setRenameValue(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter") handleRename() }}
              placeholder="Resume name"
              className="mt-1.5 border-gray-200/80 bg-white text-gray-900 focus:border-violet-400 focus:ring-violet-500/20 dark:border-white/[0.08] dark:bg-white/[0.03] dark:text-white"
            />
          </div>
          <DialogFooter className="gap-2 sm:gap-0">
            <Button variant="outline" onClick={() => { setRenameId(null); setRenameValue("") }} className="border-gray-200/80 bg-white text-gray-700 hover:bg-gray-50 dark:border-white/[0.08] dark:bg-white/[0.03] dark:text-gray-300">Cancel</Button>
            <Button onClick={handleRename} disabled={!renameValue.trim()} className="bg-violet-500 text-white hover:bg-violet-600 disabled:opacity-50">Rename</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
