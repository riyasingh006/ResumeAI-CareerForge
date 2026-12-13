"use client"

import { useState, useMemo, useCallback } from "react"
import { AnimatePresence } from "framer-motion"
import {
  Search,
  LayoutGrid,
  List,
  ArrowUpDown,
  Users,
  Filter,
} from "lucide-react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import FilterSidebar from "@/components/recruiter/filter-sidebar"
import CandidateCard, {
  type Candidate,
} from "@/components/recruiter/candidate-card"
import { useAppStore } from "@/store"
import type { RecruiterFilters } from "@/types"
import { generateId } from "@/lib/utils"

const DEFAULT_FILTERS: RecruiterFilters = {
  minATSScore: 0,
  maxATSScore: 100,
  experience: "",
  skills: [],
  location: "",
  education: "",
  resumeRating: "",
}

const MOCK_CANDIDATES: Candidate[] = [
  {
    resume: {
      id: "1",
      fileName: "john-doe-resume.pdf",
      rawText: "",
      personalInfo: {
        name: "John Doe",
        email: "john@example.com",
        phone: "+1 555-0101",
        linkedin: "linkedin.com/in/johndoe",
        github: "github.com/johndoe",
        portfolio: "",
        location: "San Francisco, CA",
        summary: "Full-stack engineer with 5 years of experience.",
      },
      education: [
        {
          institution: "Stanford University",
          degree: "Bachelor's",
          field: "Computer Science",
          startDate: "2016",
          endDate: "2020",
          gpa: "3.8",
          highlights: [],
        },
      ],
      experience: [
        {
          company: "Google",
          position: "Senior SDE",
          location: "Mountain View, CA",
          startDate: "2022",
          endDate: "",
          current: true,
          description: "Lead developer on cloud services.",
          highlights: [],
        },
        {
          company: "Meta",
          position: "SDE",
          location: "Menlo Park, CA",
          startDate: "2020",
          endDate: "2022",
          current: false,
          description: "Built frontend components.",
          highlights: [],
        },
      ],
      skills: [
        {
          category: "Programming",
          skills: [
            { name: "React", level: "expert" },
            { name: "TypeScript", level: "expert" },
            { name: "Python", level: "advanced" },
            { name: "Node.js", level: "advanced" },
            { name: "Go", level: "intermediate" },
          ],
        },
      ],
      projects: [],
      certifications: [],
      achievements: ["Published 3 papers"],
      languages: ["English", "Spanish"],
      publications: [],
      createdAt: "2024-01-15",
      updatedAt: "2024-06-20",
    },
    atsScore: {
      overall: 92,
      categories: [],
      missingKeywords: [],
      missingSkills: [],
      suggestions: [],
      aiAnalysis: {
        professionalSummary: "Strong candidate",
        strengths: ["Strong technical skills"],
        weaknesses: [],
        grammarSuggestions: [],
        formattingSuggestions: [],
        achievementSuggestions: [],
        projectSuggestions: [],
        certificationSuggestions: [],
        internshipSuggestions: [],
        salaryEstimate: "$180k",
        interviewReadinessScore: 90,
        hiringProbability: 85,
        resumeRanking: "Top 5%",
        recruiterImpression: "Excellent",
        resumeQuality: 95,
      },
    },
    rating: 5,
    status: "shortlisted",
  },
  {
    resume: {
      id: "2",
      fileName: "jane-smith-resume.pdf",
      rawText: "",
      personalInfo: {
        name: "Jane Smith",
        email: "jane@example.com",
        phone: "+1 555-0102",
        linkedin: "",
        github: "",
        portfolio: "",
        location: "New York, NY",
        summary: "Data scientist passionate about ML.",
      },
      education: [
        {
          institution: "MIT",
          degree: "Master's",
          field: "Data Science",
          startDate: "2018",
          endDate: "2020",
          gpa: "3.9",
          highlights: [],
        },
      ],
      experience: [
        {
          company: "Netflix",
          position: "Data Scientist",
          location: "New York, NY",
          startDate: "2020",
          endDate: "",
          current: true,
          description: "Recommendation systems.",
          highlights: [],
        },
      ],
      skills: [
        {
          category: "Data",
          skills: [
            { name: "Python", level: "expert" },
            { name: "SQL", level: "advanced" },
            { name: "TensorFlow", level: "advanced" },
            { name: "AWS", level: "intermediate" },
          ],
        },
      ],
      projects: [],
      certifications: [],
      achievements: [],
      languages: ["English"],
      publications: [],
      createdAt: "2024-02-10",
      updatedAt: "2024-07-01",
    },
    atsScore: {
      overall: 78,
      categories: [],
      missingKeywords: [],
      missingSkills: [],
      suggestions: [],
      aiAnalysis: {
        professionalSummary: "Good candidate",
        strengths: ["Strong ML background"],
        weaknesses: ["Could add more projects"],
        grammarSuggestions: [],
        formattingSuggestions: [],
        achievementSuggestions: [],
        projectSuggestions: [],
        certificationSuggestions: [],
        internshipSuggestions: [],
        salaryEstimate: "$145k",
        interviewReadinessScore: 75,
        hiringProbability: 70,
        resumeRanking: "Top 15%",
        recruiterImpression: "Good",
        resumeQuality: 80,
      },
    },
    rating: 4,
    status: "new",
  },
  {
    resume: {
      id: "3",
      fileName: "bob-wilson-resume.pdf",
      rawText: "",
      personalInfo: {
        name: "Bob Wilson",
        email: "bob@example.com",
        phone: "+1 555-0103",
        linkedin: "",
        github: "",
        portfolio: "",
        location: "Austin, TX",
        summary: "Junior developer.",
      },
      education: [
        {
          institution: "UT Austin",
          degree: "Bachelor's",
          field: "Software Engineering",
          startDate: "2020",
          endDate: "2024",
          gpa: "3.5",
          highlights: [],
        },
      ],
      experience: [],
      skills: [
        {
          category: "Frontend",
          skills: [
            { name: "React", level: "intermediate" },
            { name: "JavaScript", level: "intermediate" },
            { name: "Tailwind CSS", level: "beginner" },
          ],
        },
      ],
      projects: [],
      certifications: [],
      achievements: [],
      languages: ["English"],
      publications: [],
      createdAt: "2024-03-05",
      updatedAt: "2024-05-10",
    },
    atsScore: {
      overall: 55,
      categories: [],
      missingKeywords: [],
      missingSkills: [],
      suggestions: [],
      aiAnalysis: {
        professionalSummary: "Entry level",
        strengths: ["Eager to learn"],
        weaknesses: ["No work experience"],
        grammarSuggestions: [],
        formattingSuggestions: [],
        achievementSuggestions: [],
        projectSuggestions: [],
        certificationSuggestions: [],
        internshipSuggestions: [],
        salaryEstimate: "$75k",
        interviewReadinessScore: 40,
        hiringProbability: 30,
        resumeRanking: "Top 50%",
        recruiterImpression: "Average",
        resumeQuality: 55,
      },
    },
    rating: 2,
    status: "new",
  },
  {
    resume: {
      id: "4",
      fileName: "alice-chen-resume.pdf",
      rawText: "",
      personalInfo: {
        name: "Alice Chen",
        email: "alice@example.com",
        phone: "+1 555-0104",
        linkedin: "",
        github: "",
        portfolio: "",
        location: "Seattle, WA",
        summary: "DevOps engineer with cloud expertise.",
      },
      education: [
        {
          institution: "University of Washington",
          degree: "Bachelor's",
          field: "Computer Engineering",
          startDate: "2015",
          endDate: "2019",
          gpa: "3.7",
          highlights: [],
        },
      ],
      experience: [
        {
          company: "Amazon",
          position: "DevOps Engineer",
          location: "Seattle, WA",
          startDate: "2019",
          endDate: "",
          current: true,
          description: "Infrastructure automation.",
          highlights: [],
        },
      ],
      skills: [
        {
          category: "DevOps",
          skills: [
            { name: "AWS", level: "expert" },
            { name: "Docker", level: "expert" },
            { name: "Kubernetes", level: "advanced" },
            { name: "Python", level: "advanced" },
            { name: "Terraform", level: "advanced" },
          ],
        },
      ],
      projects: [],
      certifications: [
        {
          name: "AWS Solutions Architect",
          issuer: "Amazon",
          date: "2022",
        },
      ],
      achievements: [],
      languages: ["English", "Mandarin"],
      publications: [],
      createdAt: "2024-01-20",
      updatedAt: "2024-08-15",
    },
    atsScore: {
      overall: 88,
      categories: [],
      missingKeywords: [],
      missingSkills: [],
      suggestions: [],
      aiAnalysis: {
        professionalSummary: "Strong DevOps professional",
        strengths: ["Cloud expertise", "Certifications"],
        weaknesses: [],
        grammarSuggestions: [],
        formattingSuggestions: [],
        achievementSuggestions: [],
        projectSuggestions: [],
        certificationSuggestions: [],
        internshipSuggestions: [],
        salaryEstimate: "$165k",
        interviewReadinessScore: 85,
        hiringProbability: 80,
        resumeRanking: "Top 10%",
        recruiterImpression: "Very Good",
        resumeQuality: 90,
      },
    },
    rating: 4,
    status: "interview_scheduled",
    interviewDate: "2024-09-15T10:00",
  },
  {
    resume: {
      id: "5",
      fileName: "carlos-mendez-resume.pdf",
      rawText: "",
      personalInfo: {
        name: "Carlos Mendez",
        email: "carlos@example.com",
        phone: "+1 555-0105",
        linkedin: "",
        github: "",
        portfolio: "",
        location: "Remote",
        summary: "Backend engineer specializing in distributed systems.",
      },
      education: [
        {
          institution: "Georgia Tech",
          degree: "Master's",
          field: "Computer Science",
          startDate: "2017",
          endDate: "2019",
          gpa: "3.9",
          highlights: [],
        },
      ],
      experience: [
        {
          company: "Stripe",
          position: "Senior Backend Engineer",
          location: "Remote",
          startDate: "2021",
          endDate: "",
          current: true,
          description: "Payment processing systems.",
          highlights: [],
        },
        {
          company: "Uber",
          position: "Backend Engineer",
          location: "San Francisco, CA",
          startDate: "2019",
          endDate: "2021",
          current: false,
          description: "Real-time systems.",
          highlights: [],
        },
      ],
      skills: [
        {
          category: "Backend",
          skills: [
            { name: "Go", level: "expert" },
            { name: "Rust", level: "advanced" },
            { name: "Python", level: "advanced" },
            { name: "PostgreSQL", level: "expert" },
            { name: "Redis", level: "advanced" },
          ],
        },
      ],
      projects: [],
      certifications: [],
      achievements: ["Scaled payment system to 1M TPS"],
      languages: ["English", "Spanish"],
      publications: [],
      createdAt: "2024-02-28",
      updatedAt: "2024-07-30",
    },
    atsScore: {
      overall: 85,
      categories: [],
      missingKeywords: [],
      missingSkills: [],
      suggestions: [],
      aiAnalysis: {
        professionalSummary: "Strong backend engineer",
        strengths: ["Distributed systems", "Scalability"],
        weaknesses: [],
        grammarSuggestions: [],
        formattingSuggestions: [],
        achievementSuggestions: [],
        projectSuggestions: [],
        certificationSuggestions: [],
        internshipSuggestions: [],
        salaryEstimate: "$175k",
        interviewReadinessScore: 88,
        hiringProbability: 82,
        resumeRanking: "Top 10%",
        recruiterImpression: "Excellent",
        resumeQuality: 88,
      },
    },
    rating: 4,
    status: "new",
  },
  {
    resume: {
      id: "6",
      fileName: "emma-johnson-resume.pdf",
      rawText: "",
      personalInfo: {
        name: "Emma Johnson",
        email: "emma@example.com",
        phone: "+1 555-0106",
        linkedin: "",
        github: "",
        portfolio: "",
        location: "Chicago, IL",
        summary: "Frontend specialist with design background.",
      },
      education: [
        {
          institution: "RISD",
          degree: "Bachelor's",
          field: "Graphic Design",
          startDate: "2016",
          endDate: "2020",
          gpa: "3.6",
          highlights: [],
        },
      ],
      experience: [
        {
          company: "Airbnb",
          position: "Frontend Engineer",
          location: "Chicago, IL",
          startDate: "2022",
          endDate: "",
          current: true,
          description: "Design system development.",
          highlights: [],
        },
        {
          company: "Shopify",
          position: "UI Developer",
          location: "Remote",
          startDate: "2020",
          endDate: "2022",
          current: false,
          description: "Merchant dashboard.",
          highlights: [],
        },
      ],
      skills: [
        {
          category: "Frontend",
          skills: [
            { name: "React", level: "expert" },
            { name: "TypeScript", level: "advanced" },
            { name: "Tailwind CSS", level: "expert" },
            { name: "Next.js", level: "advanced" },
            { name: "Figma", level: "expert" },
          ],
        },
      ],
      projects: [],
      certifications: [],
      achievements: [],
      languages: ["English"],
      publications: [],
      createdAt: "2024-04-12",
      updatedAt: "2024-09-01",
    },
    atsScore: {
      overall: 72,
      categories: [],
      missingKeywords: [],
      missingSkills: [],
      suggestions: [],
      aiAnalysis: {
        professionalSummary: "Creative frontend engineer",
        strengths: ["Design + engineering combo"],
        weaknesses: ["Could add more backend skills"],
        grammarSuggestions: [],
        formattingSuggestions: [],
        achievementSuggestions: [],
        projectSuggestions: [],
        certificationSuggestions: [],
        internshipSuggestions: [],
        salaryEstimate: "$130k",
        interviewReadinessScore: 70,
        hiringProbability: 65,
        resumeRanking: "Top 20%",
        recruiterImpression: "Good",
        resumeQuality: 75,
      },
    },
    rating: 3,
    status: "rejected",
  },
]

const sortOptionKeys = [
  { value: "score-desc", label: "Score (High to Low)" },
  { value: "score-asc", label: "Score (Low to High)" },
  { value: "name-asc", label: "Name (A-Z)" },
  { value: "name-desc", label: "Name (Z-A)" },
  { value: "date-desc", label: "Newest First" },
  { value: "date-asc", label: "Oldest First" },
]

const statKeys = [
  { label: "Total", color: "text-foreground" },
  { label: "Avg Score", color: "text-violet-500" },
  { label: "Shortlisted", color: "text-emerald-500" },
  { label: "Interviews", color: "text-blue-500" },
  { label: "Rejected", color: "text-red-500" },
]

export default function RecruiterDashboard() {
  const [search, setSearch] = useState("")
  const [filters, setFilters] = useState<RecruiterFilters>(DEFAULT_FILTERS)
  const [sort, setSort] = useState("score-desc")
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid")
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [candidates, setCandidates] = useState<Candidate[]>(MOCK_CANDIDATES)

  const resumes = useAppStore((s) => s.resumes)

  const allCandidates = useMemo(() => {
    if (resumes.length === 0) return candidates
    const mapped: Candidate[] = resumes.map((r) => ({
      resume: r,
      atsScore: {
        overall: Math.floor(Math.random() * 40) + 60,
        categories: [],
        missingKeywords: [],
        missingSkills: [],
        suggestions: [],
        aiAnalysis: {
          professionalSummary: "",
          strengths: [],
          weaknesses: [],
          grammarSuggestions: [],
          formattingSuggestions: [],
          achievementSuggestions: [],
          projectSuggestions: [],
          certificationSuggestions: [],
          internshipSuggestions: [],
          salaryEstimate: "",
          interviewReadinessScore: 0,
          hiringProbability: 0,
          resumeRanking: "",
          recruiterImpression: "",
          resumeQuality: 0,
        },
      },
      rating: Math.floor(Math.random() * 5) + 1,
      status: "new" as const,
    }))
    return [...mapped, ...candidates]
  }, [resumes, candidates])

  const filteredCandidates = useMemo(() => {
    let result = [...allCandidates]

    if (search) {
      const q = search.toLowerCase()
      result = result.filter(
        (c) =>
          c.resume.personalInfo.name.toLowerCase().includes(q) ||
          c.resume.personalInfo.email.toLowerCase().includes(q) ||
          c.resume.personalInfo.location?.toLowerCase().includes(q) ||
          c.resume.skills.some((cat) =>
            cat.skills.some((s) => s.name.toLowerCase().includes(q))
          )
      )
    }

    result = result.filter(
      (c) =>
        c.atsScore.overall >= filters.minATSScore &&
        c.atsScore.overall <= filters.maxATSScore
    )

    if (filters.experience) {
      result = result.filter((c) => {
        const years = c.resume.experience.length
        switch (filters.experience) {
          case "0-1 years":
            return years <= 1
          case "1-3 years":
            return years >= 1 && years <= 3
          case "3-5 years":
            return years >= 3 && years <= 5
          case "5-8 years":
            return years >= 5 && years <= 8
          case "8-12 years":
            return years >= 8 && years <= 12
          case "12+ years":
            return years >= 12
          default:
            return true
        }
      })
    }

    if (filters.skills.length > 0) {
      result = result.filter((c) => {
        const candidateSkills = c.resume.skills.flatMap((cat) =>
          cat.skills.map((s) => s.name.toLowerCase())
        )
        return filters.skills.every((skill) =>
          candidateSkills.includes(skill.toLowerCase())
        )
      })
    }

    if (filters.location) {
      const loc = filters.location.toLowerCase()
      result = result.filter((c) =>
        c.resume.personalInfo.location?.toLowerCase().includes(loc)
      )
    }

    if (filters.education) {
      result = result.filter((c) => {
        const highest = c.resume.education.reduce((max, edu) => {
          const order = ["High School", "Associate's", "Bachelor's", "Master's", "PhD"]
          const maxIdx = order.indexOf(max)
          const curIdx = order.indexOf(edu.degree)
          return curIdx > maxIdx ? edu.degree : max
        }, "High School")
        return highest === filters.education
      })
    }

    if (filters.resumeRating) {
      const minRating = parseInt(filters.resumeRating.charAt(0))
      result = result.filter((c) => c.rating >= minRating)
    }

    const [field, dir] = sort.split("-")
    result.sort((a, b) => {
      let cmp = 0
      switch (field) {
        case "score":
          cmp = a.atsScore.overall - b.atsScore.overall
          break
        case "name":
          cmp = a.resume.personalInfo.name.localeCompare(
            b.resume.personalInfo.name
          )
          break
        case "date":
          cmp =
            new Date(a.resume.updatedAt).getTime() -
            new Date(b.resume.updatedAt).getTime()
          break
      }
      return dir === "desc" ? -cmp : cmp
    })

    return result
  }, [allCandidates, search, filters, sort])

  const handleShortlist = useCallback((candidate: Candidate) => {
    setCandidates((prev) =>
      prev.map((c) =>
        c.resume.id === candidate.resume.id
          ? { ...c, status: "shortlisted" as const, shortlistedAt: new Date().toISOString() }
          : c
      )
    )
  }, [])

  const handleReject = useCallback((candidate: Candidate) => {
    setCandidates((prev) =>
      prev.map((c) =>
        c.resume.id === candidate.resume.id
          ? { ...c, status: "rejected" as const }
          : c
      )
    )
  }, [])

  const handleSchedule = useCallback((candidate: Candidate) => {
    setCandidates((prev) =>
      prev.map((c) =>
        c.resume.id === candidate.resume.id
          ? {
              ...c,
              status: "interview_scheduled" as const,
              interviewDate: candidate.interviewDate,
            }
          : c
      )
    )
  }, [])

  const stats = useMemo(
    () => ({
      total: allCandidates.length,
      shortlisted: allCandidates.filter((c) => c.status === "shortlisted").length,
      interviews: allCandidates.filter((c) => c.status === "interview_scheduled").length,
      rejected: allCandidates.filter((c) => c.status === "rejected").length,
      avgScore: Math.round(
        allCandidates.reduce((sum, c) => sum + c.atsScore.overall, 0) /
          allCandidates.length
      ),
    }),
    [allCandidates]
  )

  const statValues = [stats.total, `${stats.avgScore}%`, stats.shortlisted, stats.interviews, stats.rejected]

  const sortOptions = sortOptionKeys.map((opt) => ({
    value: opt.value,
    label: opt.label,
  }))

  return (
    <div className="flex h-[calc(100vh-4rem)]">
      <FilterSidebar
        filters={filters}
        onFiltersChange={setFilters}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="flex flex-1 flex-col overflow-hidden">
        <div className="border-b bg-card/50 backdrop-blur-xl">
          <div className="px-6 py-4">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold tracking-tight">
                  {"Recruiter Dashboard"}
                </h1>
                <p className="text-sm text-muted-foreground">
                  {"Manage and review candidate resumes"}
                </p>
              </div>
              <Button
                variant="outline"
                size="icon"
                className="lg:hidden"
                onClick={() => setSidebarOpen(true)}
              >
                <Filter className="h-4 w-4" />
              </Button>
            </div>

            <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-5">
              {statKeys.map((stat, i) => (
                <div
                  key={stat.label}
                  className="rounded-lg border bg-background/50 px-3 py-2"
                >
                  <p className="text-xs text-muted-foreground">{stat.label}</p>
                  <p className={`text-lg font-bold ${stat.color}`}>
                    {statValues[i]}
                  </p>
                </div>
              ))}
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="relative flex-1 max-w-md">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder={"Search by name, email, skill, or location..."}
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-10"
                />
              </div>

              <div className="flex items-center gap-2">
                <Select value={sort} onValueChange={setSort}>
                  <SelectTrigger className="w-48">
                    <ArrowUpDown className="mr-2 h-3.5 w-3.5" />
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {sortOptions.map((opt) => (
                      <SelectItem key={opt.value} value={opt.value}>
                        {opt.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <div className="flex rounded-lg border bg-background p-0.5">
                  <Button
                    variant={viewMode === "grid" ? "secondary" : "ghost"}
                    size="icon"
                    className="h-8 w-8"
                    onClick={() => setViewMode("grid")}
                  >
                    <LayoutGrid className="h-4 w-4" />
                  </Button>
                  <Button
                    variant={viewMode === "list" ? "secondary" : "ghost"}
                    size="icon"
                    className="h-8 w-8"
                    onClick={() => setViewMode("list")}
                  >
                    <List className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {filteredCandidates.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <div className="mb-4 flex h-20 w-20 items-center justify-center rounded-2xl bg-muted">
                <Users className="h-10 w-10 text-muted-foreground/50" />
              </div>
              <h3 className="mb-2 text-lg font-semibold">{"No candidates found"}</h3>
              <p className="max-w-sm text-sm text-muted-foreground">
                {"Try adjusting your search or filters to find matching candidates."}
              </p>
            </div>
          ) : viewMode === "grid" ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3">
              <AnimatePresence mode="popLayout">
                {filteredCandidates.map((candidate) => (
                  <CandidateCard
                    key={candidate.resume.id}
                    candidate={candidate}
                    viewMode="grid"
                    onShortlist={handleShortlist}
                    onReject={handleReject}
                    onSchedule={handleSchedule}
                  />
                ))}
              </AnimatePresence>
            </div>
          ) : (
            <div className="space-y-3">
              <AnimatePresence mode="popLayout">
                {filteredCandidates.map((candidate) => (
                  <CandidateCard
                    key={candidate.resume.id}
                    candidate={candidate}
                    viewMode="list"
                    onShortlist={handleShortlist}
                    onReject={handleReject}
                    onSchedule={handleSchedule}
                  />
                ))}
              </AnimatePresence>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
