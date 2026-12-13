import { describe, it, expect } from "vitest"
import {
  analyzeSkillGap,
  canonicalizeSkillName,
  computeReadiness,
  DEFAULT_WEEKLY_HOURS,
  matchSkillsInText,
  sameSkill,
} from "./engine"
import { extractSkillsFromResume } from "./resume-skills"
import type { ResumeData } from "@/types"
import type { InputSkill } from "./types"

const SKILL_CASES: [string, string][] = [
  ["JS", "JavaScript"],
  ["javascript", "JavaScript"],
  ["Postgres", "PostgreSQL"],
  ["k8s", "Kubernetes"],
  ["ML", "Machine Learning"],
  ["NLP", "Natural Language Processing"],
  ["nodejs", "Node.js"],
  ["reactjs", "React"],
  ["ts", "TypeScript"],
]

describe("skill alias normalization", () => {
  it.each(SKILL_CASES)("canonicalizes %s to %s", (raw, expected) => {
    expect(canonicalizeSkillName(raw)).toBe(expected)
  })

  it("never merges distinct technologies", () => {
    const pairs = [
      ["AWS", "Azure"],
      ["AWS", "GCP"],
      ["React", "React Native"],
      ["Python", "PyTorch"],
      ["JavaScript", "Java"],
      ["MongoDB", "MySQL"],
    ]
    for (const [a, b] of pairs) {
      expect(sameSkill(a, b)).toBe(false)
    }
  })

  it("passes through unknown names unchanged", () => {
    expect(canonicalizeSkillName("Obscure Framework X")).toBe("Obscure Framework X")
  })
})

function makeResume(overrides: Partial<ResumeData> = {}): ResumeData {
  return {
    id: "r1",
    fileName: "test.pdf",
    rawText: "",
    personalInfo: {} as ResumeData["personalInfo"],
    education: [],
    experience: [],
    skills: [],
    projects: [],
    certifications: [],
    achievements: [],
    languages: [],
    publications: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    ...overrides,
  }
}

describe("resume skill extraction", () => {
  it("marks explicit resume skills as verified", () => {
    const resume = makeResume({
      skills: [{ category: "Languages", skills: [{ name: "JS", level: "advanced" }] }],
    })
    const result = extractSkillsFromResume(resume)
    expect(result).toHaveLength(1)
    expect(result[0]).toMatchObject({
      name: "JavaScript",
      level: "advanced",
      source: "resume",
      evidence: "verified",
    })
  })

  it("derives estimated skills from project technologies without duplicating verified ones", () => {
    const resume = makeResume({
      skills: [{ category: "Frontend", skills: [{ name: "React", level: "intermediate" }] }],
      projects: [
        {
          name: "A",
          description: "",
          technologies: ["React", "Kubernetes"],
          highlights: [],
        },
        {
          name: "B",
          description: "",
          technologies: ["Kubernetes", "Docker"],
          highlights: [],
        },
      ],
    })
    const result = extractSkillsFromResume(resume)
    const react = result.find((s) => s.name === "React")
    const kubernetes = result.find((s) => s.name === "Kubernetes")
    const docker = result.find((s) => s.name === "Docker")
    expect(react?.evidence).toBe("verified")
    expect(kubernetes?.evidence).toBe("estimated")
    expect(kubernetes?.level).toBe("intermediate")
    expect(docker?.evidence).toBe("estimated")
    expect(docker?.level).toBe("beginner")
    expect(result.filter((s) => s.name === "React")).toHaveLength(1)
  })

  it("scans experience text for known skills conservatively", () => {
    const resume = makeResume({
      experience: [
        {
          company: "Acme",
          position: "Developer",
          location: "",
          startDate: "",
          endDate: "",
          current: true,
          description: "Built REST APIs with Node.js and PostgreSQL",
          highlights: [],
        },
      ],
    })
    const names = extractSkillsFromResume(resume).map((s) => s.name)
    expect(names).toContain("REST APIs")
    expect(names).toContain("Node.js")
    expect(names).toContain("PostgreSQL")
    expect(names).not.toContain("Go")
  })
})

describe("gap analysis", () => {
  const frontendSkills = (skills: InputSkill[]) =>
    analyzeSkillGap({ skills, targetRole: "Frontend Developer" })

  it("throws for unknown roles", () => {
    expect(() => analyzeSkillGap({ skills: [{ name: "React" }], targetRole: "Wizard" })).toThrow(
      /Unknown target role/,
    )
  })

  it("flags absent core skills as critical gaps with reasons", () => {
    const analysis = frontendSkills([{ name: "Git", level: "intermediate" }])
    const htmlCss = analysis.missingSkills.find((m) => m.skill === "HTML & CSS")
    expect(htmlCss).toBeDefined()
    expect(htmlCss!.severity).toBe("critical")
    expect(htmlCss!.currentLevel).toBeNull()
    expect(htmlCss!.reason).toBeTruthy()
  })

  it("skips mastered skills entirely (resume-aware)", () => {
    const analysis = frontendSkills([
      { name: "JavaScript", level: "expert" },
      { name: "HTML & CSS", level: "expert" },
      { name: "React", level: "expert" },
      { name: "Responsive Design", level: "expert" },
      { name: "Git", level: "expert" },
      { name: "TypeScript", level: "expert" },
      { name: "REST APIs", level: "expert" },
      { name: "Redux", level: "expert" },
      { name: "Jest", level: "expert" },
      { name: "Accessibility", level: "expert" },
      { name: "Tailwind CSS", level: "expert" },
      { name: "Next.js", level: "expert" },
      { name: "Web Performance", level: "expert" },
    ])
    expect(analysis.missingSkills).toHaveLength(0)
  })

  it("treats below-target proficiency as an upgrade gap", () => {
    const analysis = frontendSkills([{ name: "React", level: "beginner" }])
    const reactGap = analysis.missingSkills.find((m) => m.skill === "React")
    expect(reactGap).toBeDefined()
    expect(reactGap!.currentLevel).toBe("beginner")
    expect(reactGap!.targetLevel).toBe("advanced")
    expect(reactGap!.gapSize).toBe(2)
  })

  it("orders gaps by priority score, not alphabetically", () => {
    const analysis = frontendSkills([])
    const scores = analysis.missingSkills.map((m) => m.priorityScore)
    expect([...scores].sort((a, b) => b - a)).toEqual(scores)
    const firstCore = analysis.missingSkills.findIndex((m) => m.importance === "core")
    const firstOptional = analysis.missingSkills.findIndex((m) => m.importance === "optional")
    expect(firstCore).toBeLessThan(firstOptional)
  })

  it("tracks prerequisite status and missing prerequisites", () => {
    const analysis = frontendSkills([])
    const reactGap = analysis.missingSkills.find((m) => m.skill === "React")!
    expect(reactGap.prerequisiteStatus).toBe("missing")
    expect(reactGap.missingPrerequisites).toContain("JavaScript")

    const partial = analyzeSkillGap({
      skills: [{ name: "REST APIs", level: "advanced" }],
      targetRole: "Backend Developer",
    })
    const microGap = partial.missingSkills.find((m) => m.skill === "Microservices")!
    expect(microGap.prerequisiteStatus).toBe("partial")
    expect(microGap.missingPrerequisites).toEqual(["Docker"])
    expect(microGap.currentLevel).toBeNull()
  })
})

describe("roadmap generation", () => {
  it("orders prerequisite skills before dependents", () => {
    const analysis = analyzeSkillGap({ skills: [], targetRole: "DevOps Engineer" })
    const positionOf = (skill: string) =>
      analysis.roadmap.findIndex((step) => step.skill === skill)
    expect(positionOf("Docker")).toBeGreaterThanOrEqual(0)
    expect(positionOf("Docker")).toBeLessThan(positionOf("Kubernetes"))
    expect(positionOf("Linux")).toBeLessThan(positionOf("Kubernetes"))

    const backend = analyzeSkillGap({ skills: [], targetRole: "Backend Developer" })
    expect(positionOf.call(null, "x")).toBe(-1)
    const gitPos = backend.roadmap.findIndex((s) => s.skill === "Git")
    const cicdPos = backend.roadmap.findIndex((s) => s.skill === "CI/CD")
    expect(gitPos).toBeGreaterThanOrEqual(0)
    expect(gitPos).toBeLessThan(cicdPos)
  })

  it("scales durations with weekly hours and defaults to 10", () => {
    const base = { skills: [{ name: "Python", level: "beginner" as const }] }
    const relaxed = analyzeSkillGap({ ...base, targetRole: "Data Scientist", weeklyHours: 5 })
    const intense = analyzeSkillGap({ ...base, targetRole: "Data Scientist", weeklyHours: 30 })
    const omitted = analyzeSkillGap({ ...base, targetRole: "Data Scientist" })
    expect(omitted.weeklyHours).toBe(DEFAULT_WEEKLY_HOURS)

    const pythonStep = (a: typeof relaxed) =>
      a.roadmap.find((s) => s.skill === "Statistics") ?? a.roadmap[0]
    const relaxedWeeks = parseInt(pythonStep(relaxed).duration, 10)
    const intenseWeeks = parseInt(pythonStep(intense).duration, 10)
    expect(relaxedWeeks).toBeGreaterThan(intenseWeeks)

    const step = pythonStep(relaxed)
    expect(step.estimatedHours).toBeGreaterThan(0)
    expect(step.duration).toMatch(/week/)
  })

  it("assigns more milestones to complex skills than simple ones", () => {
    const analysis = analyzeSkillGap({ skills: [], targetRole: "DevOps Engineer" })
    const kubernetes = analysis.roadmap.find((s) => s.skill === "Kubernetes")!
    const git = analysis.roadmap.find((s) => s.skill === "Git")!
    expect(kubernetes.steps.length).toBeGreaterThan(git.steps.length)
  })

  it("includes practical tasks, objectives, and real resources per step", () => {
    const analysis = analyzeSkillGap({ skills: [], targetRole: "Backend Developer" })
    for (const step of analysis.roadmap) {
      expect(step.id).toMatch(/^step-/)
      expect(step.practicalTasks.length).toBeGreaterThan(0)
      expect(step.objectives.length).toBeGreaterThan(0)
      expect(step.topics.length).toBeGreaterThan(0)
      for (const resource of step.resources) {
        expect(resource.url).toMatch(/^https:\/\//)
      }
    }
    const docker = analysis.roadmap.find((s) => s.skill === "Docker")!
    expect(docker.resources.length).toBeGreaterThan(0)
  })

  it("is deterministic across repeated runs", () => {
    const input = { skills: [{ name: "Python" }, { name: "SQL" }], targetRole: "Data Scientist" }
    const a = analyzeSkillGap(input)
    const b = analyzeSkillGap(input)
    expect(a.roadmap.map((s) => s.skill)).toEqual(b.roadmap.map((s) => s.skill))
    expect(a.readinessScore.score).toBe(b.readinessScore.score)
    expect(a.missingSkills.map((m) => m.skill)).toEqual(b.missingSkills.map((m) => m.skill))
  })
})

describe("readiness scoring", () => {
  const dsAnalysis = analyzeSkillGap({ skills: [], targetRole: "Data Scientist" })

  it("produces a bounded, explainable score", () => {
    const readiness = dsAnalysis.readinessScore
    expect(readiness.score).toBeGreaterThanOrEqual(0)
    expect(readiness.score).toBeLessThanOrEqual(100)
    expect(readiness.explanation).toContain("/100")
    expect(readiness.breakdown.coreCoverage).toBe(0)
  })

  it("scores experts near full readiness", () => {
    const expertSkills: InputSkill[] = dsAnalysis.targetSkills.map((t) => ({
      name: t.skill,
      level: "expert",
    }))
    const analysis = analyzeSkillGap({ skills: expertSkills, targetRole: "Data Scientist" })
    expect(analysis.missingSkills).toHaveLength(0)
    expect(analysis.readinessScore.score).toBe(100)
  })

  it("increases when roadmap steps are completed", () => {
    const analysis = analyzeSkillGap({ skills: [{ name: "Python", level: "beginner" }], targetRole: "Data Scientist" })
    const byName = new Map(analysis.currentSkills.map((s) => [s.name.toLowerCase(), s]))
    const before = computeReadiness(analysis.targetSkills, byName)
    const firstSkill = analysis.roadmap[0].skill
    const after = computeReadiness(analysis.targetSkills, byName, new Set([firstSkill]))
    expect(after.score).toBeGreaterThan(before.score)
  })
})

describe("recommendations payload", () => {
  it("provides certifications for every role and leetcode only for coding roles", () => {
    const coding = analyzeSkillGap({ skills: [], targetRole: "Full Stack Developer" })
    expect(coding.certifications.length).toBeGreaterThan(0)
    expect(coding.leetcodeProblems.length).toBeGreaterThan(0)
    for (const problem of coding.leetcodeProblems) {
      expect(problem.url).toMatch(/^https:\/\/leetcode\.com\/problems\//)
    }

    const nonCoding = analyzeSkillGap({ skills: [], targetRole: "Product Manager" })
    expect(nonCoding.certifications.length).toBeGreaterThan(0)
    expect(nonCoding.leetcodeProblems).toHaveLength(0)
  })

  it("collects deduplicated course/video/repo resources from the roadmap", () => {
    const analysis = analyzeSkillGap({ skills: [], targetRole: "DevOps Engineer" })
    const urls = analysis.courses.map((c) => c.url)
    expect(new Set(urls).size).toBe(urls.length)
    for (const course of analysis.courses) {
      expect(course.url).toMatch(/^https:\/\//)
    }
    for (const video of analysis.youtubeResources) {
      expect(video.channel).toBeTruthy()
    }
    expect(analysis.projects.length).toBeGreaterThan(0)
  })
})

describe("text matching", () => {
  it("finds known skills in free text without false positives on short words", () => {
    const matches = matchSkillsInText("Worked with docker and k8s on AWS deployments")
    expect(matches).toContain("Docker")
    expect(matches).toContain("Kubernetes")
    expect(matches).toContain("AWS")
    expect(matches).not.toContain("Go")
  })
})
