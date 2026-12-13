import type { ATSScore, ResumeData, Recommendation } from "@/types"

function hashTitle(title: string): string {
  let h = 0
  for (let i = 0; i < title.length; i++) {
    h = ((h << 5) - h + title.charCodeAt(i)) | 0
  }
  return Math.abs(h).toString(36)
}

function createRec(
  overrides: Omit<Recommendation, "id" | "createdAt" | "status">
): Recommendation {
  return {
    id: `rec-${hashTitle(overrides.title)}`,
    status: "pending",
    createdAt: new Date().toISOString(),
    ...overrides,
  }
}

export function generateRecommendations(
  atsScore: ATSScore | null,
  resume: ResumeData | null
): Recommendation[] {
  const recs: Recommendation[] = []

  if (atsScore) {
    const { categories, missingKeywords, missingSkills, suggestions, aiAnalysis } = atsScore
    const overall = atsScore.overall

    if (missingKeywords.length > 0) {
      const topKeywords = missingKeywords.slice(0, 5).join(", ")
      recs.push(
        createRec({
          title: "Add Missing Keywords",
          description: `Include these industry keywords to boost your ATS score: ${topKeywords}`,
          priority: "high",
          category: "keywords",
          actionLabel: "View Keywords",
          actionPath: "/analysis",
          icon: "Brain",
          estimatedATSGain: Math.min(15, Math.ceil(missingKeywords.length * 2)),
        })
      )
    }

    if (missingSkills.length > 0) {
      const topSkills = missingSkills.slice(0, 3).join(", ")
      recs.push(
        createRec({
          title: "Learn Missing Skills",
          description: `Add these in-demand skills to your resume: ${topSkills}`,
          priority: "high",
          category: "skills",
          actionLabel: "Skill Gap Analysis",
          actionPath: "/skill-gap",
          icon: "Target",
          estimatedATSGain: Math.min(12, Math.ceil(missingSkills.length * 3)),
        })
      )
    }

    if (suggestions.length > 0) {
      const topSuggestion = suggestions[0]
      recs.push(
        createRec({
          title: "Follow AI Suggestions",
          description: topSuggestion,
          priority: "medium",
          category: "content",
          actionLabel: "View Analysis",
          actionPath: "/analysis",
          icon: "Sparkles",
          estimatedATSGain: 5,
        })
      )
    }

    if (aiAnalysis.weaknesses.length > 0) {
      const weakness = aiAnalysis.weaknesses[0]
      recs.push(
        createRec({
          title: "Address Resume Weakness",
          description: weakness,
          priority: "medium",
          category: "content",
          actionLabel: "Improve Resume",
          actionPath: "/builder",
          icon: "FileText",
          estimatedATSGain: 8,
        })
      )
    }

    if (aiAnalysis.grammarSuggestions.length > 0) {
      recs.push(
        createRec({
          title: "Fix Grammar Issues",
          description: `${aiAnalysis.grammarSuggestions.length} grammar issue${aiAnalysis.grammarSuggestions.length > 1 ? "s" : ""} found. ${aiAnalysis.grammarSuggestions[0]}`,
          priority: "medium",
          category: "content",
          actionLabel: "Edit Resume",
          actionPath: "/builder",
          icon: "FileText",
          estimatedATSGain: 4,
        })
      )
    }

    if (aiAnalysis.formattingSuggestions.length > 0) {
      recs.push(
        createRec({
          title: "Improve Formatting",
          description: aiAnalysis.formattingSuggestions[0],
          priority: "low",
          category: "formatting",
          actionLabel: "Review Formatting",
          actionPath: "/builder",
          icon: "FileText",
          estimatedATSGain: 3,
        })
      )
    }

    if (aiAnalysis.certificationSuggestions.length > 0) {
      const cert = aiAnalysis.certificationSuggestions[0]
      recs.push(
        createRec({
          title: "Add Certifications",
          description: `Consider adding: ${cert}`,
          priority: "low",
          category: "certifications",
          actionLabel: "View Resources",
          actionPath: "/resources",
          icon: "Award",
          estimatedATSGain: 5,
        })
      )
    }

    if (overall < 60) {
      recs.push(
        createRec({
          title: "Boost Your ATS Score",
          description: "Your score is below average. Focus on keyword optimization and formatting to significantly improve.",
          priority: "high",
          category: "general",
          actionLabel: "Full Analysis",
          actionPath: "/analysis",
          icon: "TrendingUp",
          estimatedATSGain: 20,
        })
      )
    }

    const sortedCategories = [...categories].sort((a, b) => a.score - b.score)
    if (sortedCategories.length > 0 && sortedCategories[0].score < 60) {
      const weakest = sortedCategories[0]
      recs.push(
        createRec({
          title: `Improve ${weakest.name}`,
          description: `Your ${weakest.name} scored ${weakest.score}%. ${weakest.feedback}`,
          priority: weakest.score < 40 ? "high" : "medium",
          category: "content",
          actionLabel: "Fix Now",
          actionPath: "/builder",
          icon: "Target",
          estimatedATSGain: Math.ceil((60 - weakest.score) * 0.3),
        })
      )
    }

    if (aiAnalysis.interviewReadinessScore < 70) {
      recs.push(
        createRec({
          title: "Practice Interview Questions",
          description: `Your interview readiness is ${aiAnalysis.interviewReadinessScore}%. Practice mock interviews to boost confidence.`,
          priority: aiAnalysis.interviewReadinessScore < 50 ? "high" : "medium",
          category: "general",
          actionLabel: "Start Practice",
          actionPath: "/interview",
          icon: "MessageSquare",
          estimatedATSGain: 0,
        })
      )
    }
  }

  if (resume) {
    if (!resume.personalInfo?.linkedin) {
      recs.push(
        createRec({
          title: "Add LinkedIn Profile",
          description: "Adding your LinkedIn URL helps recruiters find you and boosts credibility.",
          priority: "medium",
          category: "profile",
          actionLabel: "Update Profile",
          actionPath: "/settings",
          icon: "User",
          estimatedATSGain: 3,
        })
      )
    }

    if (!resume.personalInfo?.portfolio) {
      recs.push(
        createRec({
          title: "Add Portfolio Link",
          description: "Showcase your work with a portfolio link to stand out from other candidates.",
          priority: "low",
          category: "profile",
          actionLabel: "Add Link",
          actionPath: "/settings",
          icon: "User",
          estimatedATSGain: 2,
        })
      )
    }

    if (!resume.personalInfo?.summary || resume.personalInfo.summary.length < 50) {
      recs.push(
        createRec({
          title: "Write a Professional Summary",
          description: "A compelling 3-4 sentence summary at the top of your resume makes a strong first impression.",
          priority: "high",
          category: "content",
          actionLabel: "Edit Resume",
          actionPath: "/builder",
          icon: "FileText",
          estimatedATSGain: 6,
        })
      )
    }

    if (resume.experience.length === 0) {
      recs.push(
        createRec({
          title: "Add Work Experience",
          description: "Include your work history with quantified achievements to demonstrate impact.",
          priority: "high",
          category: "experience",
          actionLabel: "Add Experience",
          actionPath: "/builder",
          icon: "Briefcase",
          estimatedATSGain: 15,
        })
      )
    }

    if (resume.education.length === 0) {
      recs.push(
        createRec({
          title: "Add Education Details",
          description: "Include your educational background to complete your resume profile.",
          priority: "medium",
          category: "education",
          actionLabel: "Add Education",
          actionPath: "/builder",
          icon: "GraduationCap",
          estimatedATSGain: 5,
        })
      )
    }

    if (resume.projects.length === 0) {
      recs.push(
        createRec({
          title: "Showcase Projects",
          description: "Adding 2-3 relevant projects demonstrates practical skills and initiative.",
          priority: "medium",
          category: "projects",
          actionLabel: "Add Projects",
          actionPath: "/builder",
          icon: "Rocket",
          estimatedATSGain: 7,
        })
      )
    }
  }

  const seenTitles = new Set<string>()
  return recs.filter((r) => {
    if (seenTitles.has(r.title)) return false
    seenTitles.add(r.title)
    return true
  })
}
