"use client"

import { useState } from "react"
import Link from "next/link"
import { motion } from "framer-motion"
import {
  Eye,
  Star,
  XCircle,
  Calendar,
  MapPin,
  Briefcase,
  GraduationCap,
  ChevronDown,
  ChevronUp,
} from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Separator } from "@/components/ui/separator"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog"
import { cn, getScoreColor } from "@/lib/utils"
import type { ResumeData, ATSScore } from "@/types"

export interface Candidate {
  resume: ResumeData
  atsScore: ATSScore
  rating: number
  status: "new" | "shortlisted" | "rejected" | "interview_scheduled"
  shortlistedAt?: string
  interviewDate?: string
}

interface CandidateCardProps {
  candidate: Candidate
  viewMode: "grid" | "list"
  onShortlist: (candidate: Candidate) => void
  onReject: (candidate: Candidate) => void
  onSchedule: (candidate: Candidate) => void
}

export default function CandidateCard({
  candidate,
  viewMode,
  onShortlist,
  onReject,
  onSchedule,
}: CandidateCardProps) {
  const [expanded, setExpanded] = useState(false)
  const [scheduleDialogOpen, setScheduleDialogOpen] = useState(false)
  const [interviewDate, setInterviewDate] = useState("")
  const [interviewTime, setInterviewTime] = useState("")

  const { resume, atsScore, rating, status } = candidate
  const allSkills = resume.skills.flatMap((cat) =>
    cat.skills.map((s) => s.name)
  )

  const getStatusLabel = (status: Candidate["status"]) => {
    switch (status) {
      case "new": return "New"
      case "shortlisted": return "Shortlisted"
      case "rejected": return "Rejected"
      case "interview_scheduled": return "Interview Scheduled"
    }
  }

  const getStatusVariant = (status: Candidate["status"]) => {
    switch (status) {
      case "new": return "info" as const
      case "shortlisted": return "success" as const
      case "rejected": return "destructive" as const
      case "interview_scheduled": return "warning" as const
    }
  }

  const getInitials = (name: string) =>
    name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2)

  const getScoreBadge = (score: number) => {
    if (score >= 85) return "success"
    if (score >= 65) return "info"
    if (score >= 45) return "warning"
    return "destructive"
  }

  const handleSchedule = () => {
    if (interviewDate && interviewTime) {
      onSchedule({ ...candidate, interviewDate: `${interviewDate}T${interviewTime}` })
      setScheduleDialogOpen(false)
      setInterviewDate("")
      setInterviewTime("")
    }
  }

  if (viewMode === "list") {
    return (
      <motion.div
        layout
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -10 }}
      >
        <Card className="group transition-all duration-200 hover:shadow-md hover:ring-1 hover:ring-violet-500/20">
          <CardContent className="p-4">
            <div className="flex items-center gap-4">
              <Avatar className="h-12 w-12 border-2 border-violet-500/20">
                <AvatarImage src={resume.fileUrl} />
                <AvatarFallback className="bg-gradient-to-br from-violet-500 to-indigo-600 text-sm font-bold text-white">
                  {getInitials(resume.personalInfo.name)}
                </AvatarFallback>
              </Avatar>

              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <h3 className="truncate font-semibold">{resume.personalInfo.name}</h3>
                  <Badge variant={getStatusVariant(status)} className="text-[10px]">
                    {getStatusLabel(status)}
                  </Badge>
                </div>
                <p className="text-sm text-muted-foreground">
                  {resume.personalInfo.location || "Location not specified"}
                </p>
              </div>

              <div className="hidden items-center gap-6 md:flex">
                <div className="text-center">
                  <p className="text-xs text-muted-foreground">{"ATS Score"}</p>
                  <p className={cn("text-lg font-bold", getScoreColor(atsScore.overall))}>
                    {atsScore.overall}%
                  </p>
                </div>
                <div className="text-center">
                  <p className="text-xs text-muted-foreground">{"Experience"}</p>
                  <p className="text-sm font-medium">
                    {resume.experience.length > 0
                      ? `${resume.experience.length} role${resume.experience.length > 1 ? "s" : ""}`
                      : "Fresher"}
                  </p>
                </div>
                <div className="text-center">
                  <p className="text-xs text-muted-foreground">{"Rating"}</p>
                  <div className="flex items-center gap-0.5">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        className={cn(
                          "h-3.5 w-3.5",
                          star <= rating
                            ? "fill-amber-400 text-amber-400"
                            : "fill-muted text-muted"
                        )}
                      />
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                <Button variant="ghost" size="icon" className="h-8 w-8" asChild>
                  <Link href={`/analysis?id=${resume.id}`}>
                    <Eye className="h-4 w-4" />
                  </Link>
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 text-emerald-500 hover:bg-emerald-500/10 hover:text-emerald-600"
                  onClick={() => onShortlist(candidate)}
                  disabled={status === "shortlisted"}
                >
                  <Star className="h-4 w-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 text-red-500 hover:bg-red-500/10 hover:text-red-600"
                  onClick={() => onReject(candidate)}
                  disabled={status === "rejected"}
                >
                  <XCircle className="h-4 w-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 text-blue-500 hover:bg-blue-500/10 hover:text-blue-600"
                  onClick={() => setScheduleDialogOpen(true)}
                  disabled={status === "interview_scheduled"}
                >
                  <Calendar className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        <ScheduleDialog
          open={scheduleDialogOpen}
          onOpenChange={setScheduleDialogOpen}
          interviewDate={interviewDate}
          interviewTime={interviewTime}
          onDateChange={setInterviewDate}
          onTimeChange={setInterviewTime}
          onConfirm={handleSchedule}
          candidateName={resume.personalInfo.name}
        />
      </motion.div>
    )
  }

  return (
    <>
      <motion.div
        layout
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        transition={{ type: "spring", stiffness: 300, damping: 25 }}
      >
        <Card className="group relative h-full overflow-hidden transition-all duration-200 hover:shadow-lg hover:ring-1 hover:ring-violet-500/20">
          <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-violet-500 via-indigo-500 to-purple-500 opacity-0 transition-opacity group-hover:opacity-100" />

          <CardContent className="flex flex-col p-5">
            <div className="mb-4 flex items-start justify-between">
              <div className="flex items-center gap-3">
                <Avatar className="h-14 w-14 border-2 border-violet-500/20 shadow-md">
                  <AvatarImage src={resume.fileUrl} />
                  <AvatarFallback className="bg-gradient-to-br from-violet-500 to-indigo-600 text-base font-bold text-white">
                    {getInitials(resume.personalInfo.name)}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <h3 className="font-semibold leading-tight">
                    {resume.personalInfo.name}
                  </h3>
                  <p className="flex items-center gap-1 text-xs text-muted-foreground">
                    <MapPin className="h-3 w-3" />
                    {resume.personalInfo.location || "Not specified"}
                  </p>
                </div>
              </div>
              <Badge
                variant={getScoreBadge(atsScore.overall)}
                className="font-mono text-xs"
              >
                {atsScore.overall}%
              </Badge>
            </div>

            <Badge
              variant={getStatusVariant(status)}
              className="mb-3 w-fit self-start text-[10px]"
            >
              {getStatusLabel(status)}
            </Badge>

            <div className="mb-3 flex flex-wrap gap-1.5">
              {allSkills.slice(0, expanded ? allSkills.length : 5).map((skill) => (
                <Badge key={skill} variant="secondary" className="text-[10px]">
                  {skill}
                </Badge>
              ))}
              {allSkills.length > 5 && (
                <Badge
                  variant="outline"
                  className="cursor-pointer text-[10px]"
                  onClick={() => setExpanded(!expanded)}
                >
                  {expanded ? (
                    <>
                      <ChevronUp className="mr-0.5 h-3 w-3" />
                      {"Less"}
                    </>
                  ) : (
                    <>
                      <ChevronDown className="mr-0.5 h-3 w-3" />
                      {`+${allSkills.length - 5} more`}
                    </>
                  )}
                </Badge>
              )}
            </div>

            <div className="mb-4 space-y-2 text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                <Briefcase className="h-3.5 w-3.5 shrink-0" />
                <span>
                  {resume.experience.length > 0
                    ? `${resume.experience.length} position${resume.experience.length > 1 ? "s" : ""} - ${resume.experience[0]?.company || "Various"}`
                    : "Fresher"}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <GraduationCap className="h-3.5 w-3.5 shrink-0" />
                <span>
                  {resume.education.length > 0
                    ? `${resume.education[0]?.degree || ""} - ${resume.education[0]?.institution || ""}`
                    : "No education listed"}
                </span>
              </div>
            </div>

            <div className="mb-3 flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star
                  key={star}
                  className={cn(
                    "h-4 w-4 transition-colors",
                    star <= rating
                      ? "fill-amber-400 text-amber-400"
                      : "fill-muted text-muted"
                  )}
                />
              ))}
              <span className="ml-1 text-xs text-muted-foreground">({rating})</span>
            </div>

            <Separator className="mb-4" />

            <div className="mt-auto flex items-center gap-2">
              <Button variant="outline" size="sm" className="flex-1" asChild>
                <Link href={`/analysis?id=${resume.id}`}>
                  <Eye className="h-3.5 w-3.5" />
                  {"View"}
                </Link>
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="flex-1 border-emerald-200 text-emerald-600 hover:bg-emerald-50 hover:text-emerald-700 dark:border-emerald-800 dark:text-emerald-400 dark:hover:bg-emerald-950"
                onClick={() => onShortlist(candidate)}
                disabled={status === "shortlisted"}
              >
                <Star className="h-3.5 w-3.5" />
                {"Shortlist"}
              </Button>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="h-8 w-8 shrink-0">
                    <ChevronDown className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem
                    className="text-red-600 focus:bg-red-50 focus:text-red-700 dark:text-red-400"
                    onClick={() => onReject(candidate)}
                    disabled={status === "rejected"}
                  >
                    <XCircle className="mr-2 h-4 w-4" />
                    {"Reject"}
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => setScheduleDialogOpen(true)}
                    disabled={status === "interview_scheduled"}
                  >
                    <Calendar className="mr-2 h-4 w-4" />
                    {"Schedule Interview"}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      <ScheduleDialog
        open={scheduleDialogOpen}
        onOpenChange={setScheduleDialogOpen}
        interviewDate={interviewDate}
        interviewTime={interviewTime}
        onDateChange={setInterviewDate}
        onTimeChange={setInterviewTime}
        onConfirm={handleSchedule}
        candidateName={resume.personalInfo.name}
      />
    </>
  )
}

function ScheduleDialog({
  open,
  onOpenChange,
  interviewDate,
  interviewTime,
  onDateChange,
  onTimeChange,
  onConfirm,
  candidateName,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  interviewDate: string
  interviewTime: string
  onDateChange: (value: string) => void
  onTimeChange: (value: string) => void
  onConfirm: () => void
  candidateName: string
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{"Schedule Interview"}</DialogTitle>
          <DialogDescription>
            {`Set an interview date and time for ${candidateName}`}
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-2">
          <div className="space-y-2">
            <Label htmlFor="date">{"Date"}</Label>
            <Input
              id="date"
              type="date"
              value={interviewDate}
              onChange={(e) => onDateChange(e.target.value)}
              min={new Date().toISOString().split("T")[0]}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="time">{"Time"}</Label>
            <Input
              id="time"
              type="time"
              value={interviewTime}
              onChange={(e) => onTimeChange(e.target.value)}
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            {"Cancel"}
          </Button>
          <Button
            onClick={onConfirm}
            disabled={!interviewDate || !interviewTime}
          >
            <Calendar className="mr-2 h-4 w-4" />
            {"Schedule"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
