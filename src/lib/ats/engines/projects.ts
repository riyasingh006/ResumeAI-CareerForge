import type { ResumeData } from "@/types"
import { clamp, getBullets, countMetrics } from "../helpers"
import type { CategoryInput, ProjectAnalysis } from "../types"

function extractProjectText(resume: ResumeData, rawText: string): string {
  if (resume.projects && resume.projects.length > 0) {
    return resume.projects
      .flatMap((p) => [p.name ?? "", p.description ?? "", ...(p.technologies ?? []), p.url ?? "", p.github ?? "", ...(p.highlights ?? [])])
      .join("\n")
  }
  const lines = rawText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0)
  const out: string[] = []
  let capture = false
  for (const line of lines) {
    if (/^(projects|personal\s+projects|key\s+projects|project\s+experience|selected\s+projects|academic\s+projects):?$/i.test(line)) {
      capture = true
      continue
    }
    if (capture) {
      if (/^(experience|education|skills|certifications|achievements|awards|languages|references):?$/i.test(line)) break
      out.push(line)
    }
  }
  return out.join("\n")
}

export function analyzeProjects(resume: ResumeData, rawText: string): ProjectAnalysis {
  const projText = extractProjectText(resume, rawText)
  const count = Math.max(resume.projects?.length ?? 0, projText.length > 0 ? 1 : 0)
  const bullets = getBullets(projText)

  let withDescription = 0
  let withTechStack = 0
  let withLinks = 0
  if (resume.projects && resume.projects.length > 0) {
    for (const p of resume.projects) {
      if (p.description && p.description.trim().length > 20) withDescription++
      if (p.technologies && p.technologies.length > 0) withTechStack++
      if (p.url || p.github) withLinks++
    }
  } else {
    for (const b of bullets) {
      if (b.text.length > 30) withDescription++
      if (/(react|node|python|java|aws|api|sql|mongo|docker|flutter|swift|android|ios|next|spring|django|flask|tensorflow|pytorch|llm|app)/i.test(b.text)) withTechStack++
      if (/https?:\/\//i.test(b.text)) withLinks++
    }
  }

  const complexityKeywords = [
    "distributed", "scalab", "concurren", "high-availab", "million", "1000+", "10k", "microservice",
    "real-time", "streaming", "kubernetes", "performance", "latency", "optimiz", "revenue", "users",
  ]
  let complexity = 0
  if (/distributed|scalab|concurren|microservice|real-time|streaming|high\s*availab/i.test(projText)) complexity += 40
  if (/\b\d+[kKmM]?\+?\s*(users|requests|queries|downloads|transactions|rows)/i.test(projText)) complexity += 30
  if (/performance|latency|optimiz|\d+\s*(ms|seconds)|throughput/i.test(projText)) complexity += 30

  let businessImpact = 0
  if (/\b\d+%|\$\d|revenue|profit|cost|saved|increase|decrease|boost|grew|adoption|retention/i.test(projText)) businessImpact += 50
  if (countMetrics(projText) > 0) businessImpact += 30
  if (/users|clients|customers|downloads|signups|daily active/i.test(projText)) businessImpact += 20

  const coverage: string[] = []
  if (/(react|angular|vue|next|flutter|swift|kotlin|android|ios|html|css)/i.test(projText)) coverage.push("frontend")
  if (/(node|express|spring|django|flask|fastapi|graphql|rest|microservice|serverless|aws lambda)/i.test(projText)) coverage.push("backend")
  if (/(sql|postgres|mysql|mongo|redis|dynamodb|database)/i.test(projText)) coverage.push("database")
  if (/(docker|kubernetes|aws|azure|gcp|terraform|ci\/cd|deploy)/i.test(projText)) coverage.push("cloud/devops")
  if (/(tensorflow|pytorch|llm|openai|machine learning|nlp|computer vision|ai)/i.test(projText)) coverage.push("ai/ml")

  const highlights: string[] = []
  if (count === 0) highlights.push("No projects section found. Add 2-4 projects with a description, tech stack and a link.")
  else {
    if (withLinks === 0) highlights.push("Add links to your projects (GitHub or live demo) so reviewers can verify the work.")
    if (complexity >= 50) highlights.push("Projects demonstrate real engineering depth such as scalability or distributed systems.")
    else highlights.push("Add technical complexity details such as scale, performance numbers or system design decisions.")
  }

  return { count, withDescription, withTechStack, withLinks, complexity, businessImpact, coverage, highlights }
}

export function scoreProjects(analysis: ProjectAnalysis): CategoryInput {
  const { count, withDescription, withTechStack, withLinks, complexity, businessImpact, coverage } = analysis
  let score = 0

  if (count >= 2 && count <= 4) score += 20
  else if (count >= 1) score += 10

  if (withTechStack >= 2 || (count > 0 && withTechStack === count)) score += 15
  else if (withTechStack > 0) score += 8

  if (withLinks > 0) score += 15
  else if (count > 0) score += 3

  if (withDescription >= 2 || (count > 0 && withDescription === count)) score += 15
  else if (withDescription > 0) score += 8

  score += Math.round(complexity / 3.33)
  score += Math.round(businessImpact / 3.33)

  if (coverage.length >= 3) score += 10
  else if (coverage.length >= 2) score += 6
  else if (coverage.length >= 1) score += 3

  let feedback = ""
  if (count === 0) feedback = "Add a Projects section with 2-4 projects including what you built, the tech stack and measurable outcomes."
  else if (score >= 70) feedback = "Strong projects section with technical depth, tech stacks and links."
  else if (score >= 45) feedback = "Projects are listed but need more depth: describe the problem, your role, the stack and a measurable result."
  else feedback = "Improve the projects section: describe what each project does, list the technologies used and include a GitHub or demo link."

  return {
    key: "projects",
    name: "Projects",
    weight: 12,
    score: clamp(score),
    feedback,
    details: { count, withLinks, complexity, businessImpact, coverage },
  }
}
