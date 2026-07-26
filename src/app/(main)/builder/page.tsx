"use client"

import { useState, useCallback, useRef } from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
  User,
  GraduationCap,
  Briefcase,
  Code2,
  FolderKanban,
  Award,
  Eye,
  ChevronLeft,
  ChevronRight,
  Download,
  FileJson,
  Save,
  Sparkles,
} from "lucide-react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"

import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { useAppStore } from "@/store"
import { generateId } from "@/lib/utils"
import type { ResumeData, PersonalInfo, Education, Experience, SkillCategory, Project, Certification } from "@/types"

import { PersonalInfoForm } from "@/components/builder/personal-info-form"
import { EducationForm } from "@/components/builder/education-form"
import { ExperienceForm } from "@/components/builder/experience-form"
import { SkillsForm } from "@/components/builder/skills-form"
import { ProjectsForm } from "@/components/builder/projects-form"
import { PreviewPanel } from "@/components/builder/preview-panel"
import { TemplateSelector } from "@/components/builder/template-selector"
import { CertificationsForm } from "@/components/builder/certifications-form"

const personalInfoSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  phone: z.string().min(10, "Phone must be at least 10 characters"),
  linkedin: z.string().url("Must be a valid URL").or(z.literal("")),
  github: z.string().url("Must be a valid URL").or(z.literal("")),
  portfolio: z.string().url("Must be a valid URL").or(z.literal("")),
  location: z.string().min(2, "Location is required"),
  summary: z.string().min(50, "Summary must be at least 50 characters").max(1000, "Summary must be under 1000 characters"),
})

type PersonalInfoFormData = z.infer<typeof personalInfoSchema>

const STEPS = [
  { id: "personal", label: "Personal Info", icon: User },
  { id: "education", label: "Education", icon: GraduationCap },
  { id: "experience", label: "Experience", icon: Briefcase },
  { id: "skills", label: "Skills", icon: Code2 },
  { id: "projects", label: "Projects", icon: FolderKanban },
  { id: "certifications", label: "Certifications", icon: Award },
  { id: "preview", label: "Preview", icon: Eye },
] as const

type StepId = (typeof STEPS)[number]["id"]

export default function BuilderPage() {
  const { currentResume, setCurrentResume, addResume } = useAppStore()
  const [currentStep, setCurrentStep] = useState<number>(0)
  const [template, setTemplate] = useState<"professional" | "modern" | "creative">("professional")
  const previewRef = useRef<HTMLDivElement>(null)

  const [personalInfo, setPersonalInfo] = useState<PersonalInfo>(
    currentResume?.personalInfo ?? {
      name: "",
      email: "",
      phone: "",
      linkedin: "",
      github: "",
      portfolio: "",
      location: "",
      summary: "",
    }
  )

  const [education, setEducation] = useState<Education[]>(
    currentResume?.education ?? []
  )

  const [experience, setExperience] = useState<Experience[]>(
    currentResume?.experience ?? []
  )

  const [skills, setSkills] = useState<SkillCategory[]>(
    currentResume?.skills ?? []
  )

  const [projects, setProjects] = useState<Project[]>(
    currentResume?.projects ?? []
  )

  const [certifications, setCertifications] = useState<Certification[]>(
    currentResume?.certifications ?? []
  )

  const form = useForm<PersonalInfoFormData>({
    resolver: zodResolver(personalInfoSchema),
    defaultValues: personalInfo,
    values: personalInfo,
  })

  const resumeData: ResumeData = {
    id: currentResume?.id ?? generateId(),
    fileName: currentResume?.fileName ?? "resume",
    rawText: "",
    personalInfo,
    education,
    experience,
    skills,
    projects,
    certifications,
    achievements: [],
    languages: [],
    publications: [],
    createdAt: currentResume?.createdAt ?? new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }

  const goNext = useCallback(() => {
    if (currentStep < STEPS.length - 1) {
      setCurrentStep((s) => s + 1)
    }
  }, [currentStep])

  const goPrev = useCallback(() => {
    if (currentStep > 0) {
      setCurrentStep((s) => s - 1)
    }
  }, [currentStep])

  const handleSave = useCallback(() => {
    setCurrentResume(resumeData)
    addResume(resumeData)
  }, [resumeData, setCurrentResume, addResume])

  const handleExportJSON = useCallback(() => {
    const blob = new Blob([JSON.stringify(resumeData, null, 2)], {
      type: "application/json",
    })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `${personalInfo.name || "resume"}-data.json`
    a.click()
    URL.revokeObjectURL(url)
  }, [resumeData, personalInfo.name])

  const handleDownloadPDF = useCallback(async () => {
    if (!previewRef.current) return
    const html2canvas = (await import("html2canvas")).default
    const { jsPDF } = await import("jspdf")

    const element = previewRef.current
    const canvas = await html2canvas(element, {
      scale: 2,
      useCORS: true,
      logging: false,
    })
    const imgData = canvas.toDataURL("image/png")
    const pdf = new jsPDF("p", "mm", "a4")
    const pdfWidth = pdf.internal.pageSize.getWidth()
    const pdfHeight = (canvas.height * pdfWidth) / canvas.width
    pdf.addImage(imgData, "PNG", 0, 0, pdfWidth, pdfHeight)
    pdf.save(`${personalInfo.name || "resume"}.pdf`)
  }, [personalInfo.name])

  const renderStep = () => {
    switch (STEPS[currentStep].id) {
      case "personal":
        return <PersonalInfoForm form={form} onChange={setPersonalInfo} />
      case "education":
        return <EducationForm education={education} onChange={setEducation} />
      case "experience":
        return <ExperienceForm experience={experience} onChange={setExperience} />
      case "skills":
        return <SkillsForm skills={skills} onChange={setSkills} />
      case "projects":
        return <ProjectsForm projects={projects} onChange={setProjects} />
      case "certifications":
        return <CertificationsForm certifications={certifications} onChange={setCertifications} />
      case "preview":
        return (
          <div className="space-y-6">
            <TemplateSelector selected={template} onSelect={setTemplate} />
            <PreviewPanel ref={previewRef} data={resumeData} template={template} />
          </div>
        )
      default:
        return null
    }
  }

  return (
    <div className="flex flex-col h-[calc(100vh-4rem)]">
      <div className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="flex items-center justify-between px-6 py-3">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-primary" />
              <h1 className="text-lg font-semibold">Resume Builder</h1>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={handleExportJSON}>
              <FileJson className="h-4 w-4 mr-1" />
              Export JSON
            </Button>
            <Button variant="outline" size="sm" onClick={handleDownloadPDF}>
              <Download className="h-4 w-4 mr-1" />
              Download PDF
            </Button>
            <Button size="sm" onClick={handleSave}>
              <Save className="h-4 w-4 mr-1" />
              Save
            </Button>
          </div>
        </div>

        <div className="px-6 pb-4">
          <div className="flex items-center gap-1 max-w-3xl mx-auto">
            {STEPS.map((step, index) => {
              const Icon = step.icon
              const isActive = index === currentStep
              const isCompleted = index < currentStep
              return (
                <div key={step.id} className="flex items-center flex-1">
                  <button
                    onClick={() => setCurrentStep(index)}
                    className={`flex items-center gap-1.5 px-2 py-1.5 rounded-md text-xs font-medium transition-all whitespace-nowrap ${
                      isActive
                        ? "bg-primary text-primary-foreground"
                        : isCompleted
                          ? "bg-primary/10 text-primary"
                          : "text-muted-foreground hover:bg-muted"
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span className="hidden md:inline">{step.label}</span>
                    <span className="md:hidden">{index + 1}</span>
                  </button>
                  {index < STEPS.length - 1 && (
                    <div
                      className={`flex-1 h-px mx-1 ${
                        index < currentStep ? "bg-primary" : "bg-border"
                      }`}
                    />
                  )}
                </div>
              )
            })}
          </div>
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden">
        <div className={`${currentStep === STEPS.length - 1 ? "w-full" : "w-full lg:w-1/2"} flex flex-col`}>
          <ScrollArea className="flex-1 p-6">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentStep}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.2 }}
              >
                {renderStep()}
              </motion.div>
            </AnimatePresence>
          </ScrollArea>

          {currentStep < STEPS.length - 1 && (
            <div className="border-t px-6 py-3 flex items-center justify-between bg-background">
              <Button
                variant="outline"
                onClick={goPrev}
                disabled={currentStep === 0}
              >
                <ChevronLeft className="h-4 w-4 mr-1" />
                Previous
              </Button>
              <div className="text-sm text-muted-foreground">
                Step {currentStep + 1} of {STEPS.length}
              </div>
              <Button onClick={goNext}>
                Next
                <ChevronRight className="h-4 w-4 ml-1" />
              </Button>
            </div>
          )}
        </div>

        {currentStep < STEPS.length - 1 && (
          <div className="hidden lg:block w-1/2 border-l bg-muted/30">
            <div className="sticky top-0 h-full overflow-auto p-4">
              <PreviewPanel ref={previewRef} data={resumeData} template={template} />
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
