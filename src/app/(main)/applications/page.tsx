"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
  Briefcase,
  Plus,
  Pencil,
  Trash2,
  MapPin,
  Link2,
  Calendar,
  Building2,
  Loader2,
  Inbox,
  ExternalLink,
  CheckCircle2,
} from "lucide-react"
import { toast } from "sonner"
import {
  APPLICATION_STATUSES,
  APPLICATION_STATUS_LABELS,
  type ApplicationStatus,
  type JobApplicationRecord,
} from "@/lib/applications/types"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

interface FormState {
  companyName: string
  jobRole: string
  applicationDate: string
  currentStatus: ApplicationStatus
  location: string
  jobUrl: string
  notes: string
}

function todayLocal(): string {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`
}

function emptyForm(): FormState {
  return {
    companyName: "",
    jobRole: "",
    applicationDate: todayLocal(),
    currentStatus: "applied",
    location: "",
    jobUrl: "",
    notes: "",
  }
}

const STATUS_STYLES: Record<ApplicationStatus, string> = {
  applied: "bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400",
  assessment: "bg-cyan-50 text-cyan-600 dark:bg-cyan-500/10 dark:text-cyan-400",
  interview: "bg-violet-50 text-violet-600 dark:bg-violet-500/10 dark:text-violet-400",
  offer: "bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400",
  rejected: "bg-red-50 text-red-600 dark:bg-red-500/10 dark:text-red-400",
  withdrawn: "bg-gray-100 text-gray-500 dark:bg-white/5 dark:text-gray-400",
}

function formatDate(value: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value)
  if (!match) return value
  const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]))
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
}

async function fetchApplications(): Promise<JobApplicationRecord[]> {
  const res = await fetch("/api/applications", { credentials: "same-origin" })
  if (!res.ok) throw new Error(`Request failed with status ${res.status}`)
  const json = await res.json()
  return Array.isArray(json?.data) ? (json.data as JobApplicationRecord[]) : []
}

export default function ApplicationsPage() {
  const [applications, setApplications] = useState<JobApplicationRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState<FormState>(emptyForm)
  const [saving, setSaving] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<JobApplicationRecord | null>(null)
  const [deleting, setDeleting] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await fetchApplications()
      setApplications(data)
    } catch {
      setError("Failed to load applications. Please try again.")
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    let active = true
    fetchApplications()
      .then((data) => {
        if (!active) return
        setApplications(data)
        setError(null)
      })
      .catch(() => {
        if (active) setError("Failed to load applications. Please try again.")
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  const stats = useMemo(() => {
    const eligible = applications.filter((a) => a.currentStatus !== "withdrawn")
    const interviews = eligible.filter((a) => a.reachedInterview).length
    const offers = applications.filter((a) => a.currentStatus === "offer").length
    const rate = eligible.length === 0 ? null : Math.round((interviews / eligible.length) * 1000) / 10
    return { total: applications.length, interviews, offers, rate }
  }, [applications])

  const openCreate = () => {
    setEditingId(null)
    setForm(emptyForm())
    setDialogOpen(true)
  }

  const openEdit = (app: JobApplicationRecord) => {
    setEditingId(app.id)
    setForm({
      companyName: app.companyName,
      jobRole: app.jobRole,
      applicationDate: app.applicationDate.slice(0, 10),
      currentStatus: app.currentStatus,
      location: app.location ?? "",
      jobUrl: app.jobUrl ?? "",
      notes: app.notes ?? "",
    })
    setDialogOpen(true)
  }

  const handleSubmit = async () => {
    if (!form.companyName.trim() || !form.jobRole.trim()) {
      toast.error("Company and job role are required.")
      return
    }
    if (!form.applicationDate) {
      toast.error("Application date is required.")
      return
    }

    setSaving(true)
    try {
      const body = {
        companyName: form.companyName.trim(),
        jobRole: form.jobRole.trim(),
        applicationDate: form.applicationDate,
        currentStatus: form.currentStatus,
        location: form.location.trim() || null,
        jobUrl: form.jobUrl.trim() || null,
        notes: form.notes.trim() || null,
      }
      const res = await fetch(editingId ? `/api/applications/${encodeURIComponent(editingId)}` : "/api/applications", {
        method: editingId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify(body),
      })
      if (!res.ok) {
        const json = await res.json().catch(() => null)
        throw new Error(json?.error || `Request failed with status ${res.status}`)
      }
      toast.success(editingId ? "Application updated." : "Application added.")
      setDialogOpen(false)
      setEditingId(null)
      await load()
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to save application.")
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      const res = await fetch(`/api/applications/${encodeURIComponent(deleteTarget.id)}`, {
        method: "DELETE",
        credentials: "same-origin",
      })
      if (!res.ok) throw new Error(`Request failed with status ${res.status}`)
      toast.success("Application deleted.")
      setDeleteTarget(null)
      await load()
    } catch {
      toast.error("Failed to delete application.")
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className="relative min-h-full">
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 h-96 w-96 rounded-full bg-violet-500/[0.07] blur-3xl" />
        <div className="absolute top-1/3 -left-40 h-80 w-80 rounded-full bg-emerald-500/[0.07] blur-3xl" />
      </div>

      <div className="relative mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
        >
          <div>
            <h1 className="text-xl font-bold tracking-tight text-gray-900 sm:text-2xl dark:text-white">
              Job Applications
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Track every application you submit and its progress.
            </p>
          </div>
          <Button
            onClick={openCreate}
            className="gap-2 bg-gradient-to-r from-violet-500 to-indigo-500 text-white shadow-lg shadow-violet-500/25"
          >
            <Plus className="h-4 w-4" />
            Add Application
          </Button>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.05 }}
          className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4"
        >
          {[
            { label: "Total", value: stats.total, suffix: "" },
            { label: "Reached Interview", value: stats.interviews, suffix: "" },
            { label: "Offers", value: stats.offers, suffix: "" },
            { label: "Interview Rate", value: stats.rate ?? "—", suffix: stats.rate === null ? "" : "%" },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-2xl border border-gray-200/80 bg-white p-4 dark:border-white/[0.08] dark:bg-white/[0.03]"
            >
              <p className="text-xs font-medium text-gray-500 dark:text-gray-400">{stat.label}</p>
              <p className="mt-1 text-2xl font-bold tracking-tight text-gray-900 dark:text-white">
                {stat.value}
                {stat.suffix && <span className="text-base font-medium text-gray-400 dark:text-gray-500">{stat.suffix}</span>}
              </p>
            </div>
          ))}
        </motion.div>

        {loading ? (
          <div className="flex items-center justify-center rounded-[18px] border border-gray-200/80 bg-white py-20 dark:border-white/[0.08] dark:bg-white/[0.03]">
            <Loader2 className="h-6 w-6 animate-spin text-violet-500" />
          </div>
        ) : error ? (
          <div className="flex flex-col items-center justify-center rounded-[18px] border border-red-200/80 bg-white px-6 py-16 dark:border-red-500/20 dark:bg-white/[0.03]">
            <p className="text-sm text-red-500">{error}</p>
            <Button variant="outline" onClick={load} className="mt-4">
              Retry
            </Button>
          </div>
        ) : applications.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-[18px] border border-gray-200/80 bg-white px-6 py-16 dark:border-white/[0.08] dark:bg-white/[0.03]">
            <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500/10 to-indigo-500/10 dark:from-violet-500/20 dark:to-indigo-500/20">
              <Inbox className="h-7 w-7 text-violet-500" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">No applications yet</h3>
            <p className="mt-1 max-w-sm text-center text-sm text-gray-500 dark:text-gray-400">
              Add the jobs you apply to and track their status over time.
            </p>
            <Button
              onClick={openCreate}
              className="mt-6 gap-2 bg-gradient-to-r from-violet-500 to-indigo-500 text-white shadow-lg shadow-violet-500/25"
            >
              <Plus className="h-4 w-4" />
              Add Application
            </Button>
          </div>
        ) : (
          <div className="space-y-3">
            <AnimatePresence mode="popLayout">
              {applications.map((app, i) => (
                <motion.div
                  key={app.id}
                  layout
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.97 }}
                  transition={{ duration: 0.25, delay: i * 0.03 }}
                  className="group rounded-[18px] border border-gray-200/80 bg-white p-5 transition-all hover:shadow-lg hover:shadow-gray-200/50 dark:border-white/[0.08] dark:bg-white/[0.03] dark:hover:border-white/[0.15]"
                >
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                    <div className="flex min-w-0 items-start gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-indigo-500 shadow-lg shadow-violet-500/20">
                        <Briefcase className="h-4.5 w-4.5 text-white" />
                      </div>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="truncate text-sm font-semibold text-gray-900 dark:text-white">
                            {app.jobRole}
                          </h3>
                          <span className={`inline-flex rounded-full px-2 py-0.5 text-[11px] font-bold ${STATUS_STYLES[app.currentStatus]}`}>
                            {APPLICATION_STATUS_LABELS[app.currentStatus]}
                          </span>
                          {app.reachedInterview && app.currentStatus !== "withdrawn" && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400">
                              <CheckCircle2 className="h-3 w-3" /> Interview
                            </span>
                          )}
                        </div>
                        <p className="mt-0.5 flex items-center gap-1 truncate text-xs text-gray-500 dark:text-gray-400">
                          <Building2 className="h-3 w-3" /> {app.companyName}
                        </p>
                        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-gray-400 dark:text-gray-500">
                          <span className="flex items-center gap-1">
                            <Calendar className="h-3 w-3" /> {formatDate(app.applicationDate)}
                          </span>
                          {app.location && (
                            <span className="flex items-center gap-1">
                              <MapPin className="h-3 w-3" /> {app.location}
                            </span>
                          )}
                          {app.jobUrl && (
                            <a
                              href={app.jobUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex items-center gap-1 text-violet-500 hover:underline"
                            >
                              <Link2 className="h-3 w-3" /> Job link <ExternalLink className="h-2.5 w-2.5" />
                            </a>
                          )}
                        </div>
                        {app.notes && (
                          <p className="mt-2 line-clamp-2 whitespace-pre-line text-xs text-gray-500 dark:text-gray-400">
                            {app.notes}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-2 self-end sm:self-start">
                      <button
                        onClick={() => openEdit(app)}
                        className="flex h-8 w-8 items-center justify-center rounded-lg border border-gray-200/80 bg-white text-gray-500 transition-all hover:border-violet-300 hover:bg-violet-50 hover:text-violet-600 dark:border-white/[0.08] dark:bg-white/[0.03] dark:text-gray-400 dark:hover:border-violet-500/30 dark:hover:text-violet-400"
                        aria-label="Edit application"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={() => setDeleteTarget(app)}
                        className="flex h-8 w-8 items-center justify-center rounded-lg border border-gray-200/80 bg-white text-gray-500 transition-all hover:border-red-300 hover:bg-red-50 hover:text-red-600 dark:border-white/[0.08] dark:bg-white/[0.03] dark:text-gray-400 dark:hover:border-red-500/30 dark:hover:text-red-400"
                        aria-label="Delete application"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>

      <Dialog
        open={dialogOpen}
        onOpenChange={(open) => {
          setDialogOpen(open)
          if (!open) setEditingId(null)
        }}
      >
        <DialogContent className="max-h-[90vh] overflow-y-auto rounded-2xl border-gray-200/80 bg-white dark:border-white/[0.08] dark:bg-gray-950">
          <DialogHeader>
            <DialogTitle className="text-gray-900 dark:text-white">
              {editingId ? "Edit Application" : "Add Application"}
            </DialogTitle>
            <DialogDescription className="text-gray-500 dark:text-gray-400">
              {editingId ? "Update the details of this application." : "Record a job you have applied to."}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="company" className="text-gray-700 dark:text-gray-300">Company</Label>
                <Input
                  id="company"
                  value={form.companyName}
                  onChange={(e) => setForm((f) => ({ ...f, companyName: e.target.value }))}
                  placeholder="Acme Inc."
                  className="mt-1.5"
                />
              </div>
              <div>
                <Label htmlFor="role" className="text-gray-700 dark:text-gray-300">Job Role</Label>
                <Input
                  id="role"
                  value={form.jobRole}
                  onChange={(e) => setForm((f) => ({ ...f, jobRole: e.target.value }))}
                  placeholder="Frontend Developer"
                  className="mt-1.5"
                />
              </div>
              <div>
                <Label htmlFor="date" className="text-gray-700 dark:text-gray-300">Application Date</Label>
                <Input
                  id="date"
                  type="date"
                  value={form.applicationDate}
                  onChange={(e) => setForm((f) => ({ ...f, applicationDate: e.target.value }))}
                  className="mt-1.5"
                />
              </div>
              <div>
                <Label className="text-gray-700 dark:text-gray-300">Status</Label>
                <Select
                  value={form.currentStatus}
                  onValueChange={(value) => setForm((f) => ({ ...f, currentStatus: value as ApplicationStatus }))}
                >
                  <SelectTrigger className="mt-1.5">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {APPLICATION_STATUSES.map((status) => (
                      <SelectItem key={status} value={status}>
                        {APPLICATION_STATUS_LABELS[status]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="location" className="text-gray-700 dark:text-gray-300">Location</Label>
                <Input
                  id="location"
                  value={form.location}
                  onChange={(e) => setForm((f) => ({ ...f, location: e.target.value }))}
                  placeholder="Remote / New York, NY"
                  className="mt-1.5"
                />
              </div>
              <div>
                <Label htmlFor="url" className="text-gray-700 dark:text-gray-300">Job URL</Label>
                <Input
                  id="url"
                  value={form.jobUrl}
                  onChange={(e) => setForm((f) => ({ ...f, jobUrl: e.target.value }))}
                  placeholder="https://..."
                  className="mt-1.5"
                />
              </div>
            </div>
            <div>
              <Label htmlFor="notes" className="text-gray-700 dark:text-gray-300">Notes</Label>
              <Textarea
                id="notes"
                value={form.notes}
                onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
                placeholder="Recruiter contact, interview rounds, follow-up dates..."
                className="mt-1.5"
                rows={3}
              />
            </div>
          </div>

          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              variant="outline"
              onClick={() => setDialogOpen(false)}
              disabled={saving}
              className="border-gray-200/80 bg-white text-gray-700 hover:bg-gray-50 dark:border-white/[0.08] dark:bg-white/[0.03] dark:text-gray-300"
            >
              Cancel
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={saving}
              className="gap-2 bg-violet-500 text-white hover:bg-violet-600 disabled:opacity-50"
            >
              {saving && <Loader2 className="h-4 w-4 animate-spin" />}
              {editingId ? "Save Changes" : "Add Application"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={!!deleteTarget} onOpenChange={(open) => { if (!open) setDeleteTarget(null) }}>
        <DialogContent className="rounded-2xl border-gray-200/80 bg-white dark:border-white/[0.08] dark:bg-gray-950">
          <DialogHeader>
            <DialogTitle className="text-gray-900 dark:text-white">Delete Application</DialogTitle>
            <DialogDescription className="text-gray-500 dark:text-gray-400">
              This will permanently remove this application and its status history. This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              variant="outline"
              onClick={() => setDeleteTarget(null)}
              disabled={deleting}
              className="border-gray-200/80 bg-white text-gray-700 hover:bg-gray-50 dark:border-white/[0.08] dark:bg-white/[0.03] dark:text-gray-300"
            >
              Cancel
            </Button>
            <Button onClick={handleDelete} disabled={deleting} className="gap-2 bg-red-500 text-white hover:bg-red-600">
              {deleting && <Loader2 className="h-4 w-4 animate-spin" />}
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
