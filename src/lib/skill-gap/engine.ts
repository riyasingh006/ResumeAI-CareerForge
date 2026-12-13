import { SKILL_LIBRARY } from "./skill-library"
import { ROLE_PROFILES, findRoleProfile, type RoleProfile } from "./role-profiles"
import {
  levelIndex,
  type AnalyzeRequestBody,
  type CurrentSkill,
  type GapSeverity,
  type InputSkill,
  type MissingSkill,
  type PrerequisiteStatus,
  type ProficiencyLevel,
  type ReadinessScore,
  type RoadmapStep,
  type SkillGapAnalysis,
  type SkillImportance,
  type TargetSkillRequirement,
} from "./types"

export const DEFAULT_WEEKLY_HOURS = 10
export const MIN_WEEKLY_HOURS = 5
export const MAX_WEEKLY_HOURS = 60

const LIBRARY_BY_NAME = new Map(SKILL_LIBRARY.map((entry) => [entry.name, entry]))

const ALIAS_TO_CANONICAL = new Map<string, string>()
for (const entry of SKILL_LIBRARY) {
  const canonicalKey = normalizeName(entry.name)
  if (!ALIAS_TO_CANONICAL.has(canonicalKey)) {
    ALIAS_TO_CANONICAL.set(canonicalKey, entry.name)
  }
  for (const alias of entry.aliases) {
    const key = normalizeName(alias)
    if (key && !ALIAS_TO_CANONICAL.has(key)) {
      ALIAS_TO_CANONICAL.set(key, entry.name)
    }
  }
}

function normalizeName(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9+#.]+/g, " ").trim()
}

export function canonicalizeSkillName(raw: string): string {
  const key = normalizeName(raw)
  return ALIAS_TO_CANONICAL.get(key) ?? raw.trim()
}

export function sameSkill(a: string, b: string): boolean {
  return canonicalizeSkillName(a).toLowerCase() === canonicalizeSkillName(b).toLowerCase()
}

const IMPORTANCE_WEIGHT: Record<SkillImportance, number> = {
  core: 40,
  important: 25,
  optional: 10,
}

const PREREQ_BONUS: Record<PrerequisiteStatus, number> = {
  satisfied: 15,
  partial: 7,
  missing: 0,
}

const SEVERITY_BONUS: Record<GapSeverity, number> = {
  critical: 10,
  high: 5,
  medium: 0,
  optional: 0,
}

function buildCurrentSkills(inputSkills: InputSkill[]): CurrentSkill[] {
  const byCanonical = new Map<string, CurrentSkill>()
  for (const input of inputSkills) {
    const rawName = input.name.trim()
    if (!rawName) continue
    const canonical = canonicalizeSkillName(rawName)
    const level: ProficiencyLevel = input.level ?? "beginner"
    const source = input.source ?? "manual"
    const evidence = input.evidence ?? "verified"
    const existing = byCanonical.get(canonical.toLowerCase())
    if (!existing) {
      byCanonical.set(canonical.toLowerCase(), {
        name: canonical,
        rawName,
        level,
        source,
        evidence,
      })
      continue
    }
    const prefersNew =
      levelIndex(level) > levelIndex(existing.level) ||
      (levelIndex(level) === levelIndex(existing.level) &&
        existing.evidence === "estimated" && evidence === "verified")
    if (prefersNew) {
      byCanonical.set(canonical.toLowerCase(), { name: canonical, rawName, level, source, evidence })
    }
  }
  return [...byCanonical.values()].sort((a, b) => a.name.localeCompare(b.name))
}

function buildTargetSkills(profile: RoleProfile): TargetSkillRequirement[] {
  return profile.skills.flatMap((def) => {
    const entry = LIBRARY_BY_NAME.get(def.skill)
    if (!entry) return []
    return [
      {
        skill: def.skill,
        category: entry.category,
        importance: def.importance,
        targetLevel: def.targetLevel,
        difficultyWeight: entry.difficultyWeight,
        prerequisites: def.prerequisites ?? [],
      },
    ]
  })
}

function classifySeverity(
  importance: SkillImportance,
  gapSize: number,
  prereqStatus: PrerequisiteStatus,
): GapSeverity {
  if (importance === "core") {
    if (gapSize >= 2) return prereqStatus === "missing" ? "high" : "critical"
    return "high"
  }
  if (importance === "important") {
    return "medium"
  }
  return "optional"
}

function prerequisiteStatusFor(
  prerequisites: string[],
  currentByName: Map<string, CurrentSkill>,
): { status: PrerequisiteStatus; missing: string[] } {
  if (prerequisites.length === 0) return { status: "satisfied", missing: [] }
  const missing = prerequisites.filter(
    (p) => !currentByName.has(p.toLowerCase()),
  )
  if (missing.length === 0) return { status: "satisfied", missing: [] }
  if (missing.length === prerequisites.length) return { status: "missing", missing }
  return { status: "partial", missing }
}

function buildMissingSkills(
  targetSkills: TargetSkillRequirement[],
  currentByName: Map<string, CurrentSkill>,
): MissingSkill[] {
  const missing: MissingSkill[] = []
  for (const target of targetSkills) {
    const current = currentByName.get(target.skill.toLowerCase())
    const currentIdx = current ? levelIndex(current.level) : -1
    const targetIdx = levelIndex(target.targetLevel)
    const gapSize = Math.max(0, targetIdx - currentIdx)
    if (gapSize <= 0) continue

    const { status, missing: missingPrereqs } = prerequisiteStatusFor(
      target.prerequisites,
      currentByName,
    )
    const severity = classifySeverity(target.importance, gapSize, status)
    const priorityScore = Math.min(
      100,
      IMPORTANCE_WEIGHT[target.importance] +
        gapSize * 8 +
        PREREQ_BONUS[status] +
        SEVERITY_BONUS[severity],
    )

    const reason = current
      ? `You list ${current.name} at ${current.level} level; this role expects ${target.importance} strength at ${target.targetLevel} level.`
      : target.prerequisites.length > 0 && status !== "satisfied"
        ? `${target.skill} is a ${target.importance} skill for this role and builds on ${target.prerequisites.join(", ")}.`
        : `${target.skill} is a ${target.importance} requirement for this role that is not in your current skill set.`

    missing.push({
      skill: target.skill,
      category: target.category,
      importance: target.importance,
      severity,
      reason,
      currentLevel: current ? current.level : null,
      targetLevel: target.targetLevel,
      gapSize,
      prerequisiteStatus: status,
      missingPrerequisites: missingPrereqs,
      priorityScore,
    })
  }
  return missing.sort(
    (a, b) => b.priorityScore - a.priorityScore || a.skill.localeCompare(b.skill),
  )
}

function skillCoverage(
  target: TargetSkillRequirement,
  currentByName: Map<string, CurrentSkill>,
  completedBoost: Set<string>,
): number {
  const current = currentByName.get(target.skill.toLowerCase())
  const bump = completedBoost.has(target.skill.toLowerCase()) ? 1 : 0
  const targetIdx = levelIndex(target.targetLevel)
  if (!current) {
    if (bump === 0) return 0
    return targetIdx === 0 ? 1 : 1 / targetIdx
  }
  if (targetIdx === 0) return 1
  const effectiveIdx = Math.min(3, levelIndex(current.level) + bump)
  return Math.min(effectiveIdx, targetIdx) / targetIdx
}

function coverageForGroup(
  group: TargetSkillRequirement[],
  currentByName: Map<string, CurrentSkill>,
  completedBoost: Set<string>,
): number {
  if (group.length === 0) return 100
  let total = 0
  for (const target of group) {
    total += skillCoverage(target, currentByName, completedBoost)
  }
  return Math.round((total / group.length) * 100)
}

function bandFor(score: number): ReadinessScore["band"] {
  if (score < 30) return "entry"
  if (score < 55) return "developing"
  if (score < 75) return "proficient"
  if (score < 90) return "strong"
  return "ready"
}

export function computeReadiness(
  targetSkills: TargetSkillRequirement[],
  currentByName: Map<string, CurrentSkill>,
  completedSkills: Set<string> = new Set(),
): ReadinessScore {
  const boost = completedBoostSet(completedSkills)
  const core = targetSkills.filter((t) => t.importance === "core")
  const important = targetSkills.filter((t) => t.importance === "important")
  const optional = targetSkills.filter((t) => t.importance === "optional")

  const coreCoverage = coverageForGroup(core, currentByName, boost)
  const importantCoverage = coverageForGroup(important, currentByName, boost)
  const optionalCoverage = coverageForGroup(optional, currentByName, boost)

  const depthParts: number[] = []
  for (const target of targetSkills) {
    depthParts.push(Math.min(skillCoverage(target, currentByName, boost), 1))
  }
  const averageDepth =
    depthParts.length > 0
      ? Math.round((depthParts.reduce((a, b) => a + b, 0) / depthParts.length) * 100)
      : 100

  const score = Math.round(coreCoverage * 0.6 + importantCoverage * 0.3 + optionalCoverage * 0.1)

  const explanation =
    `You currently cover ${coreCoverage}% of the core requirements` +
    (important.length > 0 ? `, ${importantCoverage}% of important ones` : "") +
    `. Overall readiness for this role is ${score}/100 (${bandFor(score)}). ` +
    `Completing roadmap steps below raises this score.`

  return {
    score,
    band: bandFor(score),
    breakdown: { coreCoverage, importantCoverage, optionalCoverage, averageDepth },
    explanation,
  }
}

function completedBoostSet(completedSkills: Set<string>): Set<string> {
  return new Set([...completedSkills].map((s) => s.toLowerCase()))
}

function milestoneCount(difficultyWeight: number, gapSize: number): number {
  if (difficultyWeight >= 4 && gapSize >= 2) return 6
  if (difficultyWeight >= 4) return 5
  if (difficultyWeight === 3) return 4
  return 3
}

function buildMilestones(topics: string[], tasks: string[], count: number): string[] {
  const milestones: string[] = []
  const topicCopy = [...topics]
  const taskCopy = [...tasks]
  while (milestones.length < count) {
    if (topicCopy.length > 0) {
      milestones.push(`Study: ${topicCopy.shift()}`)
    }
    if (milestones.length < count && taskCopy.length > 0) {
      milestones.push(`Practice: ${taskCopy.shift()}`)
    }
    if (topicCopy.length === 0 && taskCopy.length === 0) break
  }
  return milestones
}

function estimateHours(difficultyWeight: number, gapSize: number): number {
  const hoursPerStep = 20 + difficultyWeight * 8
  return hoursPerStep * Math.max(1, gapSize)
}

function durationLabel(hours: number, weeklyHours: number): string {
  const weeks = Math.max(1, Math.ceil(hours / weeklyHours))
  if (weeks === 1) return "1 week"
  const low = Math.max(1, Math.round(weeks * 0.75))
  return low === weeks ? `${weeks} weeks` : `${low}-${weeks} weeks`
}

function topologicalOrder(missing: MissingSkill[]): MissingSkill[] {
  const byName = new Map(missing.map((m) => [m.skill.toLowerCase(), m]))
  const dependents = new Map<string, string[]>()
  const inDegree = new Map<string, number>()
  for (const item of missing) {
    const key = item.skill.toLowerCase()
    const deps = item.missingPrerequisites.filter((p) => byName.has(p.toLowerCase()))
    inDegree.set(key, deps.length)
    for (const dep of deps) {
      const depKey = dep.toLowerCase()
      dependents.set(depKey, [...(dependents.get(depKey) ?? []), key])
    }
  }

  const ordered: MissingSkill[] = []
  const available = missing.filter(
    (m) => (inDegree.get(m.skill.toLowerCase()) ?? 0) === 0,
  )

  while (available.length > 0) {
    available.sort(
      (a, b) => b.priorityScore - a.priorityScore || a.skill.localeCompare(b.skill),
    )
    const next = available.shift()!
    ordered.push(next)
    for (const dependent of dependents.get(next.skill.toLowerCase()) ?? []) {
      const remaining = (inDegree.get(dependent) ?? 1) - 1
      inDegree.set(dependent, remaining)
      if (remaining === 0) {
        const depItem = byName.get(dependent)
        if (depItem) available.push(depItem)
      }
    }
  }

  for (const item of missing) {
    if (!ordered.includes(item)) ordered.push(item)
  }
  return ordered
}

function projectForSkill(skill: string, profile: RoleProfile) {
  const libraryEntry = LIBRARY_BY_NAME.get(skill)
  if (libraryEntry?.project) return libraryEntry.project
  const roleProject = profile.projects.find((p) =>
    p.technologies.some((t) => t.toLowerCase() === skill.toLowerCase()),
  )
  return roleProject
}

function hostname(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "")
  } catch {
    return url
  }
}

export function analyzeSkillGap(request: AnalyzeRequestBody): SkillGapAnalysis {
  const profile = findRoleProfile(request.targetRole)
  if (!profile) {
    throw new Error(`Unknown target role: "${request.targetRole}"`)
  }

  const weeklyHours = Math.min(
    MAX_WEEKLY_HOURS,
    Math.max(MIN_WEEKLY_HOURS, request.weeklyHours ?? DEFAULT_WEEKLY_HOURS),
  )

  const currentSkills = buildCurrentSkills(request.skills ?? [])
  const currentByName = new Map(currentSkills.map((s) => [s.name.toLowerCase(), s]))
  const targetSkills = buildTargetSkills(profile)
  const missingSkills = buildMissingSkills(targetSkills, currentByName)

  const readinessScore = computeReadiness(targetSkills, currentByName)

  const ordered = topologicalOrder(missingSkills)
  const roadmap: RoadmapStep[] = ordered.map((item, index) => {
    const entry = LIBRARY_BY_NAME.get(item.skill)
    const estimatedHours = estimateHours(entry?.difficultyWeight ?? 3, item.gapSize)
    const milestones = milestoneCount(entry?.difficultyWeight ?? 3, item.gapSize)
    const topics = entry?.topics ?? [`Core concepts of ${item.skill}`]
    const tasks = entry?.practicalTasks ?? [`Apply ${item.skill} in a small hands-on exercise`]
    const project = projectForSkill(item.skill, profile)

    return {
      id: `step-${index + 1}`,
      skill: item.skill,
      priority: index + 1,
      level: item.targetLevel,
      duration: durationLabel(estimatedHours, weeklyHours),
      estimatedHours,
      prerequisites: item.missingPrerequisites.filter((p) =>
        ordered.some((o) => o.skill === p),
      ),
      prerequisiteStatus: item.prerequisiteStatus,
      steps: buildMilestones(topics, tasks, milestones),
      objectives: topics.slice(0, 3).map((t) => `Develop working command of ${t.toLowerCase()}`),
      topics,
      practicalTasks: tasks,
      project: project
        ? {
            title: project.title,
            description: project.description,
            technologies: project.technologies,
            difficulty: project.difficulty,
          }
        : undefined,
      resources: entry?.resources ?? [],
      severity: item.severity,
    }
  })

  const totalWeeks = roadmap.reduce((sum, step) => {
    const match = step.duration.match(/^(\d+)/)
    return sum + (match ? parseInt(match[1], 10) : 1)
  }, 0)

  const courseResources = new Map<string, { title: string; platform: string; url: string }>()
  const videoResources = new Map<string, { title: string; channel: string; url: string; duration: string }>()
  const repoResources = new Map<string, { name: string; url: string; stars: number; description: string }>()

  for (const step of roadmap) {
    for (const resource of step.resources) {
      if ((resource.type === "course" || resource.type === "documentation") && !courseResources.has(resource.url)) {
        courseResources.set(resource.url, {
          title: resource.title,
          platform: hostname(resource.url),
          url: resource.url,
        })
      }
      if (resource.type === "video" && !videoResources.has(resource.url)) {
        videoResources.set(resource.url, {
          title: resource.title,
          channel: resource.channel ?? "YouTube",
          url: resource.url,
          duration: "video series",
        })
      }
      if (resource.type === "repository" && !repoResources.has(resource.url)) {
        repoResources.set(resource.url, {
          name: resource.title,
          url: resource.url,
          stars: resource.stars ?? 0,
          description: `Reference repository for ${step.skill}`,
        })
      }
    }
  }

  const leetcodeProblems = profile.codingInterviewFocus
    ? [
        { title: "Two Sum", difficulty: "easy", url: "https://leetcode.com/problems/two-sum/", topic: "Arrays & Hashing" },
        { title: "Valid Parentheses", difficulty: "easy", url: "https://leetcode.com/problems/valid-parentheses/", topic: "Stacks" },
        { title: "Longest Substring Without Repeating Characters", difficulty: "medium", url: "https://leetcode.com/problems/longest-substring-without-repeating-characters/", topic: "Sliding Window" },
        { title: "Merge Intervals", difficulty: "medium", url: "https://leetcode.com/problems/merge-intervals/", topic: "Intervals" },
        { title: "LRU Cache", difficulty: "medium", url: "https://leetcode.com/problems/lru-cache/", topic: "Design" },
        { title: "Coin Change", difficulty: "medium", url: "https://leetcode.com/problems/coin-change/", topic: "Dynamic Programming" },
        { title: "Clone Graph", difficulty: "medium", url: "https://leetcode.com/problems/clone-graph/", topic: "Graphs" },
        { title: "Top K Frequent Elements", difficulty: "medium", url: "https://leetcode.com/problems/top-k-frequent-elements/", topic: "Heaps" },
        { title: "Design Twitter", difficulty: "medium", url: "https://leetcode.com/problems/design-twitter/", topic: "System Design" },
      ]
    : []

  return {
    targetRole: profile.title,
    roleSummary: profile.summary,
    weeklyHours,
    totalWeeks,
    currentSkills,
    targetSkills,
    missingSkills,
    readinessScore,
    roadmap,
    courses: [...courseResources.values()].map((c) => ({ ...c, rating: 4.5, duration: "self-paced" })),
    certifications: profile.certifications.map((c) => ({ ...c })),
    projects: profile.projects.map((p) => ({ ...p })),
    youtubeResources: [...videoResources.values()],
    githubRepos: [...repoResources.values()],
    leetcodeProblems,
  }
}

export function listRoleTitles(): string[] {
  return ROLE_PROFILES.map((r) => r.title)
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
}

export function matchSkillsInText(text: string): string[] {
  const lower = text.toLowerCase()
  if (!lower.trim()) return []
  const found = new Set<string>()
  for (const entry of SKILL_LIBRARY) {
    const candidates = [entry.name, ...entry.aliases].filter(
      (candidate) => candidate.length >= 3 || /[#.+]/.test(candidate),
    )
    for (const candidate of candidates) {
      const pattern = new RegExp(`(^|[^a-z0-9+#.])${escapeRegExp(candidate)}([^a-z0-9+#.]|$)`, "i")
      if (pattern.test(lower)) {
        found.add(entry.name)
        break
      }
    }
  }
  return [...found]
}
