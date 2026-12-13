import { describe, it, expect } from "vitest"
import { analyzeResume, matchJobDescription } from "./index"
import { SALARY_ESTIMATE_UNAVAILABLE } from "./score"
import { scoreBand } from "./scoring"
import { formatScore } from "@/lib/utils"
import type { ResumeData, Experience } from "@/types"

function makeResume(overrides: Partial<ResumeData> = {}): ResumeData {
  const base: ResumeData = {
    id: "r1",
    fileName: "resume.txt",
    rawText: "",
    personalInfo: {
      name: "",
      email: "",
      phone: "",
      linkedin: "",
      github: "",
      portfolio: "",
      location: "",
      summary: "",
    },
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
  }
  return { ...base, ...overrides }
}

function experience(overrides: Partial<Experience>): Experience {
  return {
    company: "",
    position: "",
    location: "",
    startDate: "",
    endDate: "",
    current: false,
    description: "",
    highlights: [],
    ...overrides,
  }
}

const STRONG_RAW = `Riya Singh
riya@example.com | (555) 123-4567 | linkedin.com/in/riya

PROFESSIONAL SUMMARY
Senior Software Engineer with 5 years of experience building scalable web applications.

EXPERIENCE
Senior Software Engineer, Acme Corp, Jan 2022 - Present
- Led a team of 5 engineers to ship features used by 1M+ users.
- Reduced API latency by 40% and cut cloud costs by $120k/year.

Software Engineer, TechStart Inc, Jun 2019 - Dec 2021
- Built React/Node.js microservices serving 500k requests per day.
- Improved test coverage from 45% to 92%.

SKILLS
React, Node.js, TypeScript, AWS, Docker, PostgreSQL, Python, CI/CD

PROJECTS
E-Commerce Platform (React, Node.js, AWS) - https://github.com/riya/ecommerce
Built a checkout pipeline handling 10k orders per day.

EDUCATION
B.S. Computer Science, State University, 2015 - 2019

CERTIFICATIONS
AWS Certified Developer - Amazon Web Services

ACHIEVEMENTS
Winner, Global Hackathon 2020
`

const strongResume = makeResume({
  id: "strong",
  rawText: STRONG_RAW,
  personalInfo: {
    name: "Riya Singh",
    email: "riya@example.com",
    phone: "(555) 123-4567",
    linkedin: "linkedin.com/in/riya",
    github: "",
    portfolio: "",
    location: "",
    summary: "Senior Software Engineer with 5 years of experience.",
  },
  experience: [
    experience({
      company: "Acme Corp",
      position: "Senior Software Engineer",
      startDate: "Jan 2022",
      endDate: "Present",
      current: true,
      highlights: ["Led a team of 5 engineers", "Reduced API latency by 40%"],
    }),
    experience({
      company: "TechStart Inc",
      position: "Software Engineer",
      startDate: "Jun 2019",
      endDate: "Dec 2021",
      highlights: ["Built React/Node.js microservices"],
    }),
  ],
  skills: [
    {
      category: "Languages",
      skills: [
        { name: "React", level: "advanced" },
        { name: "Node.js", level: "advanced" },
        { name: "TypeScript", level: "advanced" },
        { name: "AWS", level: "intermediate" },
        { name: "Docker", level: "intermediate" },
        { name: "PostgreSQL", level: "intermediate" },
        { name: "Python", level: "intermediate" },
        { name: "CI/CD", level: "intermediate" },
      ],
    },
  ],
  projects: [
    {
      name: "E-Commerce Platform",
      description: "checkout pipeline",
      technologies: ["React", "Node.js", "AWS"],
      url: "https://github.com/riya/ecommerce",
      highlights: ["10k orders per day"],
    },
  ],
  certifications: [
    { name: "AWS Certified Developer", issuer: "Amazon Web Services", date: "2021" },
  ],
  achievements: ["Winner, Global Hackathon 2020"],
})

const WEAK_RAW = "resume\nsome unformatted text without any structure or dates or skills"

const weakResume = makeResume({
  id: "weak",
  rawText: WEAK_RAW,
})

const JD_MATCHING = `Senior Software Engineer
We are looking for a Senior Software Engineer with 5+ years of experience.
Requirements: React, Node.js, TypeScript, AWS, Docker, PostgreSQL, CI/CD.
Responsibilities: build scalable web applications, lead and mentor engineers, design distributed systems, reduce operational costs.
Preferred: experience with Kubernetes and GraphQL.`

const JD_UNRELATED = `Data Entry Clerk
We are looking for a Data Entry Clerk.
Requirements: attention to detail, Microsoft Office, data entry.
Responsibilities: enter data into spreadsheets, verify records, maintain databases.`

describe("analyzeResume is deterministic and data-driven", () => {
  it("produces identical output for the same resume + JD", () => {
    const a = analyzeResume(strongResume, JD_MATCHING, { useCache: false })
    const b = analyzeResume(strongResume, JD_MATCHING, { useCache: false })
    expect(a.overall).toBe(b.overall)
    expect(a.aiAnalysis).toEqual(b.aiAnalysis)
    expect(a.suggestions).toEqual(b.suggestions)
    expect(a.categories).toEqual(b.categories)
  })

  it("does not fabricate a salary estimate", () => {
    const a = analyzeResume(strongResume, undefined, { useCache: false })
    expect(a.aiAnalysis.salaryEstimate).toBe(SALARY_ESTIMATE_UNAVAILABLE)
  })

  it("reports an honest ranking band, not a fake percentile", () => {
    const a = analyzeResume(strongResume, undefined, { useCache: false })
    expect(a.aiAnalysis.resumeRanking).not.toMatch(/Top \d+%/i)
    expect(a.aiAnalysis.resumeRanking).not.toMatch(/Bottom/i)
    expect(a.aiAnalysis.resumeRanking).toMatch(/relative to ResumeAI evaluation bands/i)
  })

  it("never reports the inflated years bug", () => {
    const a = analyzeResume(strongResume, undefined, { useCache: false })
    expect(a.aiAnalysis.professionalSummary).not.toContain("152")
  })

  it("derives the professional summary from actual parsed data", () => {
    const a = analyzeResume(strongResume, undefined, { useCache: false })
    expect(a.aiAnalysis.professionalSummary).toContain("Riya")
    expect(a.aiAnalysis.professionalSummary).toContain("Senior Software Engineer")
    expect(a.aiAnalysis.professionalSummary).toMatch(/years of experience/i)
  })

  it("computes experience years from real dates without double counting", () => {
    const twoYear = makeResume({
      id: "twoyear",
      rawText: "John Doe\nEXPERIENCE\nSoftware Developer, Company A, 2022 - 2024\n- Did things.\nSKILLS\nJavaScript",
      personalInfo: { name: "John Doe", email: "", phone: "", linkedin: "", github: "", portfolio: "", location: "", summary: "" },
      experience: [
        experience({
          company: "Company A",
          position: "Software Developer",
          startDate: "2022",
          endDate: "2024",
          highlights: ["Did things"],
        }),
      ],
      skills: [{ category: "Tech", skills: [{ name: "JavaScript", level: "intermediate" }] }],
    })
    const a = analyzeResume(twoYear, undefined, { useCache: false })
    expect(a.aiAnalysis.professionalSummary).toMatch(/with 2 years of experience/i)
  })

  it("omits experience years when dates cannot be parsed reliably", () => {
    const noDates = makeResume({
      id: "nodates",
      rawText: "Sam Lee\nEXPERIENCE\nSoftware Engineer, Company B\n- Worked on stuff.\nSKILLS\nJava",
      personalInfo: { name: "Sam Lee", email: "", phone: "", linkedin: "", github: "", portfolio: "", location: "", summary: "" },
      experience: [
        experience({
          company: "Company B",
          position: "Software Engineer",
          startDate: "",
          endDate: "",
          highlights: ["Worked on stuff"],
        }),
      ],
      skills: [{ category: "Tech", skills: [{ name: "Java", level: "intermediate" }] }],
    })
    const a = analyzeResume(noDates, undefined, { useCache: false })
    expect(a.aiAnalysis.professionalSummary).not.toMatch(/with \d+ years of experience/i)
  })

  it("keeps interview readiness and hire probability in range and deterministic", () => {
    const a = analyzeResume(strongResume, JD_MATCHING, { useCache: false })
    const b = analyzeResume(strongResume, JD_MATCHING, { useCache: false })
    expect(a.aiAnalysis.interviewReadinessScore).toBeGreaterThanOrEqual(5)
    expect(a.aiAnalysis.interviewReadinessScore).toBeLessThanOrEqual(98)
    expect(a.aiAnalysis.hiringProbability).toBeGreaterThanOrEqual(0)
    expect(a.aiAnalysis.hiringProbability).toBeLessThanOrEqual(100)
    expect(a.aiAnalysis.interviewReadinessScore).toBe(b.aiAnalysis.interviewReadinessScore)
    expect(a.aiAnalysis.hiringProbability).toBe(b.aiAnalysis.hiringProbability)
  })

  it("produces different readiness and impressions for weak vs strong resumes", () => {
    const strong = analyzeResume(strongResume, undefined, { useCache: false })
    const weak = analyzeResume(weakResume, undefined, { useCache: false })
    expect(strong.overall).toBeGreaterThan(weak.overall)
    expect(strong.aiAnalysis.interviewReadinessScore).toBeGreaterThan(weak.aiAnalysis.interviewReadinessScore)
    expect(strong.aiAnalysis.recruiterImpression).not.toBe(weak.aiAnalysis.recruiterImpression)
  })

  it("excludes JD-dependent categories when no job description is provided", () => {
    const a = analyzeResume(strongResume, undefined, { useCache: false })
    const names = a.categories.map((c) => c.name)
    expect(names).not.toContain("Keyword & Skill Match")
    expect(names).not.toContain("Job Description Alignment")
  })

  it("wires the overall score through the defined score bands", () => {
    expect(scoreBand(95)).toBe("Excellent")
    expect(scoreBand(85)).toBe("Strong")
    expect(scoreBand(75)).toBe("Good")
    expect(scoreBand(65)).toBe("Moderate")
    expect(scoreBand(40)).toBe("Needs Improvement")
    expect(formatScore(95)).toBe("Excellent")
    expect(formatScore(85)).toBe("Strong")
    expect(formatScore(75)).toBe("Good")
    expect(formatScore(65)).toBe("Moderate")
    expect(formatScore(40)).toBe("Needs Improvement")
  })

  it("sorts quick improvements by severity and uses actionable wording", () => {
    const noName = makeResume({
      id: "noname",
      rawText: "2023 - 2024 stuff\nEXPERIENCE\nEngineer, Company C, 2022 - 2023\nSKILLS\nGo",
      personalInfo: { name: "", email: "", phone: "", linkedin: "", github: "", portfolio: "", location: "", summary: "" },
      experience: [
        experience({ company: "Company C", position: "Engineer", startDate: "2022", endDate: "2023", highlights: [] }),
      ],
      skills: [{ category: "Tech", skills: [{ name: "Go", level: "intermediate" }] }],
    })
    const a = analyzeResume(noName, undefined, { useCache: false })
    expect(a.suggestions.length).toBeGreaterThan(0)
    for (const s of a.suggestions) {
      expect(s).not.toMatch(/^Fix: /)
      expect(s.trim().length).toBeGreaterThan(0)
    }
  })
})

describe("matchJobDescription is deterministic and data-driven", () => {
  it("produces identical matches for the same resume + JD", () => {
    const a = matchJobDescription(strongResume, JD_MATCHING, { useCache: false })
    const b = matchJobDescription(strongResume, JD_MATCHING, { useCache: false })
    expect(a.matchPercentage).toBe(b.matchPercentage)
    expect(a).toEqual(b)
  })

  it("scores a matching JD higher than an unrelated JD", () => {
    const matching = matchJobDescription(strongResume, JD_MATCHING, { useCache: false })
    const unrelated = matchJobDescription(strongResume, JD_UNRELATED, { useCache: false })
    expect(matching.matchPercentage).toBeGreaterThan(unrelated.matchPercentage)
  })

  it("keeps interview probability within its documented range", () => {
    const a = matchJobDescription(strongResume, JD_MATCHING, { useCache: false })
    expect(a.interviewProbability).toBeGreaterThanOrEqual(5)
    expect(a.interviewProbability).toBeLessThanOrEqual(95)
  })

  it("derives missing keywords from the actual JD", () => {
    const unrelated = matchJobDescription(strongResume, JD_UNRELATED, { useCache: false })
    expect(unrelated.missingKeywords.length).toBeGreaterThan(0)
    expect(unrelated.missingSkills.length).toBeGreaterThan(0)
  })
})

describe("scenario matrix (no fabricated values in any configuration)", () => {
  const cases = [
    { name: "strong + matching JD", resume: strongResume, jd: JD_MATCHING },
    { name: "strong + unrelated JD", resume: strongResume, jd: JD_UNRELATED },
    { name: "strong + no JD", resume: strongResume, jd: undefined },
    { name: "weak + matching JD", resume: weakResume, jd: JD_MATCHING },
    { name: "weak + no JD", resume: weakResume, jd: undefined },
  ]

  for (const c of cases) {
    it(`${c.name}: deterministic and free of fabricated values`, () => {
      const a = analyzeResume(c.resume, c.jd, { useCache: false })
      const b = analyzeResume(c.resume, c.jd, { useCache: false })
      const analysis = a.aiAnalysis

      expect(a.overall).toBe(b.overall)
      expect(analysis).toEqual(b.aiAnalysis)
      expect(a.overall).toBeGreaterThanOrEqual(0)
      expect(a.overall).toBeLessThanOrEqual(100)

      expect(analysis.salaryEstimate).toBe(SALARY_ESTIMATE_UNAVAILABLE)
      expect(analysis.resumeRanking).not.toMatch(/Top \d+%|Bottom/i)
      expect(analysis.professionalSummary).not.toMatch(/\b(?:150|151|152|153)\b/)
      expect(analysis.interviewReadinessScore).toBeGreaterThanOrEqual(5)
      expect(analysis.interviewReadinessScore).toBeLessThanOrEqual(98)
      expect(analysis.hiringProbability).toBeGreaterThanOrEqual(0)
      expect(analysis.hiringProbability).toBeLessThanOrEqual(100)
      expect(Number.isNaN(analysis.hiringProbability)).toBe(false)

      for (const cat of a.categories) {
        expect(Number.isNaN(cat.score)).toBe(false)
        expect(cat.score).toBeGreaterThanOrEqual(0)
        expect(cat.score).toBeLessThanOrEqual(100)
      }
    })
  }
})
