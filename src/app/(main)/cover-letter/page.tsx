"use client"

import { useState, useCallback } from "react"
import { FileText, ArrowLeft } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { useAppStore } from "@/store"
import type { CoverLetterType } from "@/types"

import { CoverLetterForm } from "@/components/cover-letter/cover-letter-form"
import { CoverLetterPreview } from "@/components/cover-letter/cover-letter-preview"

const SAMPLE_LETTERS: Record<CoverLetterType, string> = {
  professional: `Dear Hiring Manager,

I am writing to express my strong interest in the position at your esteemed organization. With over five years of professional experience in software development, I have honed my ability to deliver high-quality solutions that drive business value and innovation.

In my current role, I have successfully led cross-functional teams in the development of scalable microservices architecture, resulting in a 40% improvement in system performance. My expertise in modern web technologies, combined with my commitment to writing clean, maintainable code, has consistently enabled me to exceed project expectations.

I am particularly drawn to this opportunity because of your organization's commitment to technological excellence and innovation. I believe my skills in full-stack development, cloud architecture, and team leadership would make me a valuable addition to your team.

I would welcome the opportunity to discuss how my background, skills, and achievements align with your needs. Thank you for considering my application.

Sincerely,
[Your Name]`,

  internship: `Dear Hiring Manager,

I am excited to apply for the internship position at your organization. As a computer science student with a passion for technology and a strong academic record, I am eager to contribute to your team while gaining invaluable industry experience.

During my studies, I have developed a solid foundation in data structures, algorithms, and software engineering principles. My coursework and personal projects have given me hands-on experience with modern frameworks and development practices. I have completed several projects that demonstrate my ability to learn quickly and apply new concepts effectively.

I am particularly enthusiastic about this opportunity because it aligns perfectly with my career goals in software engineering. I am a quick learner, a collaborative team player, and I am committed to making a meaningful contribution to your organization.

Thank you for your time and consideration. I look forward to the opportunity to discuss how I can contribute to your team.

Best regards,
[Your Name]`,

  sde: `Dear Hiring Manager,

I am writing to express my interest in the Software Development Engineer position. With extensive experience in building distributed systems and scalable applications, I am confident in my ability to contribute meaningfully to your engineering team.

Throughout my career, I have designed and implemented production-grade software systems serving millions of users. My expertise spans the full software development lifecycle, from requirements gathering and system design to implementation, testing, and deployment. I have deep proficiency in programming languages including TypeScript, Python, and Java, and extensive experience with cloud platforms and containerization technologies.

What sets me apart is my ability to balance technical excellence with practical business considerations. I consistently deliver solutions that are not only technically sound but also aligned with business objectives and user needs.

I am excited about the possibility of bringing my technical skills and problem-solving abilities to your team. I would welcome the opportunity to discuss how I can contribute to your engineering goals.

Best regards,
[Your Name]`,

  "ai-engineer": `Dear Hiring Manager,

I am thrilled to apply for the AI Engineer position at your organization. With a strong background in machine learning, deep learning, and natural language processing, I am passionate about building intelligent systems that solve real-world problems.

My experience includes designing and training neural networks, developing production ML pipelines, and deploying models at scale. I have worked extensively with frameworks such as PyTorch and TensorFlow, and have hands-on experience with large language models, computer vision systems, and recommendation engines.

I am particularly drawn to this role because of your organization's innovative approach to AI. I believe my technical expertise, combined with my ability to translate complex research into practical applications, makes me an ideal candidate for this position.

I am eager to contribute to cutting-edge AI projects and would welcome the opportunity to discuss how my skills and experience align with your team's goals.

Sincerely,
[Your Name]`,

  "data-scientist": `Dear Hiring Manager,

I am writing to express my interest in the Data Scientist position. With a robust background in statistical analysis, machine learning, and data-driven decision making, I am excited about the opportunity to contribute to your analytics team.

My experience encompasses the entire data science lifecycle, from data collection and cleaning to advanced modeling and visualization. I have successfully delivered projects involving predictive analytics, customer segmentation, A/B testing, and recommendation systems using Python, SQL, and modern ML frameworks.

I am passionate about uncovering insights from data and translating them into actionable business strategies. My strong communication skills enable me to present complex findings to both technical and non-technical stakeholders effectively.

I am particularly impressed by your organization's commitment to data-driven innovation. I would welcome the opportunity to bring my analytical expertise and business acumen to your team.

Best regards,
[Your Name]`,
}

export default function CoverLetterPage() {
  const { currentResume, recordActivity } = useAppStore()
  const [isGenerating, setIsGenerating] = useState(false)
  const [generatedContent, setGeneratedContent] = useState("")
  const [showResult, setShowResult] = useState(false)
  const [letterInfo, setLetterInfo] = useState({ jobTitle: "", company: "" })

  const handleGenerate = useCallback(
    async (data: {
      type: CoverLetterType
      jobTitle: string
      company: string
      tone: string
    }) => {
      setIsGenerating(true)
      setLetterInfo({ jobTitle: data.jobTitle, company: data.company })

      // Simulate generation delay
      await new Promise((resolve) => setTimeout(resolve, 2000))

      setGeneratedContent(SAMPLE_LETTERS[data.type])
      setShowResult(true)
      setIsGenerating(false)
      recordActivity("cover_letter")
    },
    [recordActivity]
  )

  const handleBack = useCallback(() => {
    setShowResult(false)
    setGeneratedContent("")
  }, [])

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        {showResult && (
          <Button variant="ghost" size="icon" onClick={handleBack}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
        )}
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <FileText className="h-6 w-6 text-primary" />
            {"Cover Letter Generator"}
          </h1>
          <p className="text-muted-foreground mt-1">
            {showResult
              ? "Review, edit, and download your cover letter"
              : "Create a tailored cover letter for your job application"}
          </p>
        </div>
      </div>

      {showResult ? (
        <CoverLetterPreview
          content={generatedContent}
          jobTitle={letterInfo.jobTitle}
          company={letterInfo.company}
          onContentChange={setGeneratedContent}
        />
      ) : (
        <Card>
          <CardContent className="p-6">
            <CoverLetterForm onGenerate={handleGenerate} isGenerating={isGenerating} />
          </CardContent>
        </Card>
      )}
    </div>
  )
}
