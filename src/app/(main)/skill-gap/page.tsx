"use client"

import { useState, useCallback, useMemo } from "react"
import { motion } from "framer-motion"
import {
  Target,
  Sparkles,
  Loader2,
  AlertTriangle,
  Route,
  BookOpen,
  Gauge,
  FileDown,
} from "lucide-react"
import { toast } from "sonner"
import { useAppStore } from "@/store"
import { useSession } from "@/lib/auth-client"
import type { SkillEntry } from "@/types"
import {
  canonicalizeSkillName,
  computeReadiness,
  DEFAULT_WEEKLY_HOURS,
} from "@/lib/skill-gap/engine"
import { extractSkillsFromResume } from "@/lib/skill-gap/resume-skills"
import { ROLE_PROFILES } from "@/lib/skill-gap/role-profiles"
import type { InputSkill, SkillGapAnalysis } from "@/lib/skill-gap/types"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Separator } from "@/components/ui/separator"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { SkillInput } from "@/components/skill-gap/skill-input"
import { RoadmapView } from "@/components/skill-gap/roadmap-view"
import { ResourceCards } from "@/components/skill-gap/resource-cards"
import { LearningPath } from "@/components/skill-gap/learning-path"

const TARGET_ROLES = ROLE_PROFILES.map((role) => role.title)

const WEEKLY_HOURS_OPTIONS = [5, 7, 10, 15, 20, 25, 30]

const severityBadgeClass: Record<string, string> = {
  critical: "bg-red-500/5 border-red-500/20 text-red-700 dark:text-red-400",
  high: "bg-orange-500/5 border-orange-500/20 text-orange-700 dark:text-orange-400",
  medium: "bg-yellow-500/5 border-yellow-500/20 text-yellow-700 dark:text-yellow-400",
  optional: "bg-slate-500/5 border-slate-500/20 text-slate-600 dark:text-slate-400",
}

type ProgressMap = Record<string, string[]>

function progressStorageKey(userId: string) {
  return `resumeai-skillgap-progress-${userId}`
}

function loadProgressMap(userId: string): ProgressMap {
  try {
    const raw = localStorage.getItem(progressStorageKey(userId))
    return raw ? (JSON.parse(raw) as ProgressMap) : {}
  } catch {
    return {}
  }
}

function persistProgress(userId: string, role: string, stepIds: Set<string>) {
  try {
    const map = loadProgressMap(userId)
    map[role] = [...stepIds]
    localStorage.setItem(progressStorageKey(userId), JSON.stringify(map))
  } catch {
    // storage unavailable; progress stays in-memory
  }
}

export default function SkillGapPage() {
  const { currentResume, recordActivity } = useAppStore()
  const { data: session } = useSession()
  const userId = session?.user?.id

  const [skills, setSkills] = useState<InputSkill[]>([])
  const [targetRole, setTargetRole] = useState("")
  const [weeklyHours, setWeeklyHours] = useState(DEFAULT_WEEKLY_HOURS)
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [analysis, setAnalysis] = useState<SkillGapAnalysis | null>(null)
  const [completedStepIds, setCompletedStepIds] = useState<Set<string>>(new Set())

  const handleSkillsChange = useCallback(
    (entries: SkillEntry[]) => {
      setSkills(
        entries.map((entry) => {
          const previous = skills.find((s) => s.name === entry.name)
          return {
            name: entry.name,
            level: entry.proficiency,
            source: previous?.source ?? "manual",
            evidence: previous?.evidence ?? "verified",
          }
        }),
      )
    },
    [skills],
  )

  const handleImportFromResume = useCallback(() => {
    if (!currentResume) return
    const resumeSkills = extractSkillsFromResume(currentResume)
    if (resumeSkills.length === 0) {
      toast.info("No recognizable skills found in the selected resume.")
      return
    }
    setSkills((previous) => {
      const seen = new Set(previous.map((s) => canonicalizeSkillName(s.name).toLowerCase()))
      const merged = [...previous]
      for (const resumeSkill of resumeSkills) {
        if (!seen.has(resumeSkill.name.toLowerCase())) {
          merged.push(resumeSkill)
          seen.add(resumeSkill.name.toLowerCase())
        }
      }
      return merged
    })
    toast.success(`Imported ${resumeSkills.length} skills from "${currentResume.fileName}".`)
  }, [currentResume])

  const handleAnalyze = useCallback(async () => {
    if (skills.length === 0 || !targetRole) return
    setIsAnalyzing(true)
    try {
      const response = await fetch("/api/skill-gap/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ skills, targetRole, weeklyHours }),
      })
      const payload = await response.json().catch(() => null)
      if (!response.ok) {
        toast.error(payload?.error ?? "Failed to analyze skill gap. Please try again.")
        return
      }
      const result = payload as SkillGapAnalysis
      setAnalysis(result)
      if (userId) {
        const map = loadProgressMap(userId)
        setCompletedStepIds(new Set(map[result.targetRole] ?? []))
      } else {
        setCompletedStepIds(new Set())
      }
      recordActivity("skill_gap")
      toast.success(
        `Found ${result.missingSkills.length} skill gaps for ${result.targetRole}. Readiness: ${result.readinessScore.score}/100.`,
      )
    } catch {
      toast.error("Network error while analyzing skill gap. Please try again.")
    } finally {
      setIsAnalyzing(false)
    }
  }, [skills, targetRole, weeklyHours, userId, recordActivity])

  const handleToggleStep = useCallback(
    (stepId: string) => {
      setCompletedStepIds((previous) => {
        const next = new Set(previous)
        if (next.has(stepId)) next.delete(stepId)
        else next.add(stepId)
        if (analysis && userId) persistProgress(userId, analysis.targetRole, next)
        return next
      })
    },
    [analysis, userId],
  )

  const liveReadiness = useMemo(() => {
    if (!analysis) return null
    const boost = new Set(
      analysis.roadmap.filter((step) => completedStepIds.has(step.id)).map((step) => step.skill),
    )
    const currentByName = new Map(analysis.currentSkills.map((s) => [s.name.toLowerCase(), s]))
    return computeReadiness(analysis.targetSkills, currentByName, boost)
  }, [analysis, completedStepIds])

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.4 }}
        className="space-y-8"
      >
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Target className="h-6 w-6 text-primary" />
            <h1 className="text-3xl font-bold tracking-tight">{"Skill Gap Analyzer"}</h1>
          </div>
          <p className="text-muted-foreground">
            {"Identify missing skills and get a personalized learning roadmap for your target role."}
          </p>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card className="border-0 shadow-lg bg-gradient-to-br from-card to-muted/20">
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-primary" />
                {"Configure Analysis"}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <label className="text-sm font-medium">{"Your Current Skills"}</label>
                  {currentResume && (
                    <Button
                      variant="outline"
                      size="sm"
                      className="gap-1.5 h-8 text-xs"
                      onClick={handleImportFromResume}
                    >
                      <FileDown className="h-3.5 w-3.5" />
                      {`Import from "${currentResume.fileName}"`}
                    </Button>
                  )}
                </div>
                <SkillInput
                  skills={skills.map((s) => ({ name: s.name, proficiency: s.level ?? "beginner" }))}
                  onChange={handleSkillsChange}
                />
              </div>

              <div className="grid gap-6 sm:grid-cols-[1fr_180px]">
                <div className="space-y-3">
                  <label className="text-sm font-medium">{"Target Role"}</label>
                  <Select value={targetRole} onValueChange={setTargetRole}>
                    <SelectTrigger>
                      <SelectValue placeholder={"Select your target role..."} />
                    </SelectTrigger>
                    <SelectContent>
                      {TARGET_ROLES.map((role) => (
                        <SelectItem key={role} value={role}>
                          {role}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-3">
                  <label className="text-sm font-medium">{"Weekly Hours"}</label>
                  <Select
                    value={String(weeklyHours)}
                    onValueChange={(value) => setWeeklyHours(Number(value))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {WEEKLY_HOURS_OPTIONS.map((hours) => (
                        <SelectItem key={hours} value={String(hours)}>
                          {`${hours} hrs / week`}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <Button
                onClick={handleAnalyze}
                disabled={isAnalyzing || skills.length === 0 || !targetRole}
                className="w-full gap-2"
                size="lg"
              >
                {isAnalyzing ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    {"Analyzing Skill Gap..."}
                  </>
                ) : (
                  <>
                    <Target className="h-4 w-4" />
                    {"Analyze Skill Gap"}
                  </>
                )}
              </Button>
            </CardContent>
          </Card>
        </motion.div>

        {analysis && liveReadiness && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-8"
          >
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.05 }}
            >
              <Card className="border-0 shadow-lg bg-gradient-to-br from-primary/5 to-card">
                <CardContent className="p-6 space-y-4">
                  <div className="flex items-center gap-2 mb-1">
                    <Gauge className="h-5 w-5 text-primary" />
                    <h2 className="text-lg font-semibold">{`${analysis.targetRole} Readiness`}</h2>
                    <Badge variant="secondary" className="ml-auto text-xs">
                      {`${liveReadiness.score}/100 · ${liveReadiness.band}`}
                    </Badge>
                  </div>
                  <Progress value={liveReadiness.score} className="h-2.5" />
                  <p className="text-sm text-muted-foreground">{liveReadiness.explanation}</p>
                  <Separator />
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                    {[
                      { label: "Core", value: liveReadiness.breakdown.coreCoverage },
                      { label: "Important", value: liveReadiness.breakdown.importantCoverage },
                      { label: "Optional", value: liveReadiness.breakdown.optionalCoverage },
                      { label: "Avg Depth", value: liveReadiness.breakdown.averageDepth },
                    ].map((stat) => (
                      <div key={stat.label} className="rounded-lg border bg-background p-3 text-center">
                        <p className="text-lg font-bold">{`${stat.value}%`}</p>
                        <p className="text-xs text-muted-foreground">{stat.label}</p>
                      </div>
                    ))}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {`${analysis.missingSkills.length} gaps · ~${analysis.totalWeeks} weeks at ${analysis.weeklyHours} hrs/week`}
                  </p>
                </CardContent>
              </Card>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
            >
              <Card className="border-0 shadow-lg bg-gradient-to-br from-red-500/5 to-card">
                <CardContent className="p-6">
                  <div className="flex items-center gap-2 mb-4">
                    <AlertTriangle className="h-5 w-5 text-red-500" />
                    <h2 className="text-lg font-semibold">{"Missing Skills"}</h2>
                    <Badge variant="destructive" className="ml-auto text-xs">
                      {`${analysis.missingSkills.length} gaps found`}
                    </Badge>
                  </div>
                  {analysis.missingSkills.length === 0 ? (
                    <p className="text-sm text-muted-foreground">
                      {"No gaps - you meet every requirement we track for this role."}
                    </p>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      {analysis.missingSkills.map((skill) => (
                        <motion.div
                          key={skill.skill}
                          initial={{ opacity: 0, scale: 0.8 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ delay: 0.2 }}
                          title={skill.reason}
                        >
                          <Badge
                            variant="outline"
                            className={`px-3 py-1.5 text-sm gap-1.5 ${severityBadgeClass[skill.severity]}`}
                          >
                            {skill.skill}
                            <span className="text-[9px] font-semibold uppercase opacity-70">
                              {skill.severity}
                            </span>
                          </Badge>
                        </motion.div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <Card className="border-0 shadow-lg">
                <CardContent className="p-6">
                  <div className="flex items-center gap-2 mb-6">
                    <Route className="h-5 w-5 text-primary" />
                    <h2 className="text-lg font-semibold">{"Learning Path"}</h2>
                  </div>
                  <LearningPath
                    items={analysis.roadmap}
                    completedIds={completedStepIds}
                    onToggleStep={handleToggleStep}
                  />
                </CardContent>
              </Card>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              <Card className="border-0 shadow-lg">
                <CardContent className="p-6">
                  <div className="flex items-center gap-2 mb-6">
                    <Route className="h-5 w-5 text-primary" />
                    <h2 className="text-lg font-semibold">{"Detailed Roadmap"}</h2>
                  </div>
                  <RoadmapView
                    items={analysis.roadmap}
                    completedIds={completedStepIds}
                    onToggleStep={handleToggleStep}
                  />
                </CardContent>
              </Card>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
            >
              <Card className="border-0 shadow-lg">
                <CardContent className="p-6">
                  <div className="flex items-center gap-2 mb-6">
                    <BookOpen className="h-5 w-5 text-primary" />
                    <h2 className="text-lg font-semibold">{"Resources & Recommendations"}</h2>
                  </div>
                  <ResourceCards
                    courses={analysis.courses}
                    certifications={analysis.certifications}
                    projects={analysis.projects}
                    youtubeResources={analysis.youtubeResources}
                    githubRepos={analysis.githubRepos}
                    leetcodeProblems={analysis.leetcodeProblems}
                  />
                </CardContent>
              </Card>
            </motion.div>
          </motion.div>
        )}

        {!analysis && !isAnalyzing && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
          >
            <Card className="border-0 shadow-md border-dashed">
              <CardContent className="flex flex-col items-center justify-center py-16 space-y-4">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/5">
                  <Target className="h-8 w-8 text-muted-foreground/40" />
                </div>
                <div className="text-center space-y-2">
                  <h3 className="text-lg font-semibold text-muted-foreground">
                    {"Ready to Find Your Skill Gaps?"}
                  </h3>
                  <p className="text-sm text-muted-foreground max-w-md">
                    {"Add your current skills and select a target role to get a comprehensive analysis of what you need to learn, complete with courses, projects, and a personalized roadmap."}
                  </p>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </motion.div>
    </div>
  )
}
