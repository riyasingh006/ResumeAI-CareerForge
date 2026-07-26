"use client"

import React from "react"
import {
  Mail,
  Phone,
  Link2,
  GitFork,
  Globe,
  MapPin,
} from "lucide-react"
import type { ResumeData } from "@/types"
import { cn } from "@/lib/utils"

interface PreviewPanelProps {
  data: ResumeData
  template: "professional" | "modern" | "creative"
}

const TEMPLATE_STYLES = {
  professional: {
    header: "bg-blue-700 text-white",
    headerAccent: "bg-blue-600",
    sectionTitle: "text-blue-700 border-b-blue-200",
    skillBadge: "bg-blue-100 text-blue-800",
    link: "text-blue-600",
    name: "text-blue-800",
  },
  modern: {
    header: "bg-purple-700 text-white",
    headerAccent: "bg-purple-600",
    sectionTitle: "text-purple-700 border-b-purple-200",
    skillBadge: "bg-purple-100 text-purple-800",
    link: "text-purple-600",
    name: "text-purple-800",
  },
  creative: {
    header: "bg-gradient-to-r from-amber-500 via-rose-500 to-purple-600 text-white",
    headerAccent: "bg-rose-500",
    sectionTitle: "text-rose-700 border-b-rose-200",
    skillBadge: "bg-rose-100 text-rose-800",
    link: "text-rose-600",
    name: "text-rose-800",
  },
}

export const PreviewPanel = React.forwardRef<HTMLDivElement, PreviewPanelProps>(
  ({ data, template }, ref) => {
    const styles = TEMPLATE_STYLES[template]
    const { personalInfo, education, experience, skills, projects, certifications } = data

    return (
      <div className="flex justify-center">
        <div
          ref={ref}
          className="w-full max-w-[210mm] bg-white text-gray-900 shadow-xl text-[10pt] leading-relaxed"
          style={{ fontFamily: "'Georgia', 'Times New Roman', serif" }}
        >
          <div className={cn("px-8 py-6", styles.header)}>
            <h1
              className="text-2xl font-bold tracking-wide"
              style={{ color: "white" }}
            >
              {personalInfo.name || "Your Name"}
            </h1>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-2 text-sm opacity-90">
              {personalInfo.email && (
                <span className="flex items-center gap-1">
                  <Mail className="h-3 w-3" />
                  {personalInfo.email}
                </span>
              )}
              {personalInfo.phone && (
                <span className="flex items-center gap-1">
                  <Phone className="h-3 w-3" />
                  {personalInfo.phone}
                </span>
              )}
              {personalInfo.location && (
                <span className="flex items-center gap-1">
                  <MapPin className="h-3 w-3" />
                  {personalInfo.location}
                </span>
              )}
              {personalInfo.linkedin && (
                <span className="flex items-center gap-1">
                  <Link2 className="h-3 w-3" />
                  LinkedIn
                </span>
              )}
              {personalInfo.github && (
                <span className="flex items-center gap-1">
                  <GitFork className="h-3 w-3" />
                  GitHub
                </span>
              )}
              {personalInfo.portfolio && (
                <span className="flex items-center gap-1">
                  <Globe className="h-3 w-3" />
                  Portfolio
                </span>
              )}
            </div>
          </div>

          <div className="px-8 py-6 space-y-5">
            {personalInfo.summary && (
              <section>
                <h2
                  className={cn(
                    "text-sm font-bold uppercase tracking-wider border-b-2 pb-1 mb-2",
                    styles.sectionTitle
                  )}
                  style={{ color: undefined }}
                >
                  Professional Summary
                </h2>
                <p className="text-[10pt] leading-relaxed text-gray-700 whitespace-pre-line">
                  {personalInfo.summary}
                </p>
              </section>
            )}

            {experience.length > 0 && experience.some((e) => e.company || e.position) && (
              <section>
                <h2
                  className={cn(
                    "text-sm font-bold uppercase tracking-wider border-b-2 pb-1 mb-2",
                    styles.sectionTitle
                  )}
                >
                  Work Experience
                </h2>
                <div className="space-y-3">
                  {experience.map(
                    (exp, i) =>
                      (exp.company || exp.position) && (
                        <div key={i}>
                          <div className="flex justify-between items-start">
                            <div>
                              <h3 className="font-bold text-[10.5pt] text-gray-900">
                                {exp.position}
                              </h3>
                              <p className={cn("font-medium text-[10pt]", styles.link)}>
                                {exp.company}
                                {exp.location && ` • ${exp.location}`}
                              </p>
                            </div>
                            <span className="text-[9pt] text-gray-500 whitespace-nowrap ml-2">
                              {exp.startDate && `${exp.startDate} - `}
                              {exp.current ? "Present" : exp.endDate}
                            </span>
                          </div>
                          {exp.description && (
                            <p className="text-[10pt] text-gray-700 mt-1">
                              {exp.description}
                            </p>
                          )}
                          {exp.highlights.length > 0 && (
                            <ul className="list-disc list-inside mt-1 space-y-0.5">
                              {exp.highlights.map((h, j) => (
                                <li key={j} className="text-[10pt] text-gray-700">
                                  {h}
                                </li>
                              ))}
                            </ul>
                          )}
                        </div>
                      )
                  )}
                </div>
              </section>
            )}

            {education.length > 0 && education.some((e) => e.institution || e.degree) && (
              <section>
                <h2
                  className={cn(
                    "text-sm font-bold uppercase tracking-wider border-b-2 pb-1 mb-2",
                    styles.sectionTitle
                  )}
                >
                  Education
                </h2>
                <div className="space-y-3">
                  {education.map(
                    (edu, i) =>
                      (edu.institution || edu.degree) && (
                        <div key={i}>
                          <div className="flex justify-between items-start">
                            <div>
                              <h3 className="font-bold text-[10.5pt] text-gray-900">
                                {edu.degree}
                                {edu.field && ` in ${edu.field}`}
                              </h3>
                              <p className={cn("font-medium text-[10pt]", styles.link)}>
                                {edu.institution}
                              </p>
                            </div>
                            <span className="text-[9pt] text-gray-500 whitespace-nowrap ml-2">
                              {edu.startDate && `${edu.startDate} - `}
                              {edu.endDate}
                            </span>
                          </div>
                          {edu.gpa && (
                            <p className="text-[10pt] text-gray-600">
                              GPA: {edu.gpa}
                            </p>
                          )}
                          {edu.highlights.length > 0 && (
                            <ul className="list-disc list-inside mt-1 space-y-0.5">
                              {edu.highlights.map((h, j) => (
                                <li key={j} className="text-[10pt] text-gray-700">
                                  {h}
                                </li>
                              ))}
                            </ul>
                          )}
                        </div>
                      )
                  )}
                </div>
              </section>
            )}

            {skills.length > 0 && skills.some((c) => c.skills.length > 0) && (
              <section>
                <h2
                  className={cn(
                    "text-sm font-bold uppercase tracking-wider border-b-2 pb-1 mb-2",
                    styles.sectionTitle
                  )}
                >
                  Skills
                </h2>
                <div className="space-y-1.5">
                  {skills.map(
                    (cat, i) =>
                      cat.skills.length > 0 && (
                        <div key={i}>
                          <span className="font-bold text-[10pt] text-gray-900">
                            {cat.category}:{" "}
                          </span>
                          <span className="text-[10pt] text-gray-700">
                            {cat.skills.map((s) => s.name).join(", ")}
                          </span>
                        </div>
                      )
                  )}
                </div>
              </section>
            )}

            {projects.length > 0 && projects.some((p) => p.name) && (
              <section>
                <h2
                  className={cn(
                    "text-sm font-bold uppercase tracking-wider border-b-2 pb-1 mb-2",
                    styles.sectionTitle
                  )}
                >
                  Projects
                </h2>
                <div className="space-y-3">
                  {projects.map(
                    (proj, i) =>
                      proj.name && (
                        <div key={i}>
                          <div className="flex justify-between items-start">
                            <h3 className="font-bold text-[10.5pt] text-gray-900">
                              {proj.name}
                            </h3>
                            <div className="flex gap-2 text-[9pt]">
                              {proj.url && (
                                <span className={styles.link}>{proj.url}</span>
                              )}
                              {proj.github && (
                                <span className={styles.link}>{proj.github}</span>
                              )}
                            </div>
                          </div>
                          {proj.description && (
                            <p className="text-[10pt] text-gray-700 mt-0.5">
                              {proj.description}
                            </p>
                          )}
                          {proj.technologies.length > 0 && (
                            <div className="flex flex-wrap gap-1 mt-1">
                              {proj.technologies.map((tech, j) => (
                                <span
                                  key={j}
                                  className={cn(
                                    "text-[8pt] px-1.5 py-0.5 rounded font-medium",
                                    styles.skillBadge
                                  )}
                                >
                                  {tech}
                                </span>
                              ))}
                            </div>
                          )}
                          {proj.highlights.length > 0 && (
                            <ul className="list-disc list-inside mt-1 space-y-0.5">
                              {proj.highlights.map((h, j) => (
                                <li key={j} className="text-[10pt] text-gray-700">
                                  {h}
                                </li>
                              ))}
                            </ul>
                          )}
                        </div>
                      )
                  )}
                </div>
              </section>
            )}

            {certifications.length > 0 && certifications.some((c) => c.name) && (
              <section>
                <h2
                  className={cn(
                    "text-sm font-bold uppercase tracking-wider border-b-2 pb-1 mb-2",
                    styles.sectionTitle
                  )}
                >
                  Certifications
                </h2>
                <div className="space-y-1">
                  {certifications.map(
                    (cert, i) =>
                      cert.name && (
                        <div key={i} className="flex justify-between items-center">
                          <div>
                            <span className="font-bold text-[10pt] text-gray-900">
                              {cert.name}
                            </span>
                            {cert.issuer && (
                              <span className="text-[10pt] text-gray-600">
                                {" "}
                                — {cert.issuer}
                              </span>
                            )}
                          </div>
                          {cert.date && (
                            <span className="text-[9pt] text-gray-500">
                              {cert.date}
                            </span>
                          )}
                        </div>
                      )
                  )}
                </div>
              </section>
            )}

            {!personalInfo.name &&
              !personalInfo.summary &&
              experience.length === 0 &&
              education.length === 0 &&
              skills.length === 0 &&
              projects.length === 0 &&
              certifications.length === 0 && (
                <div className="text-center py-12 text-gray-400">
                  <p className="text-lg">Start filling in your resume details</p>
                  <p className="text-sm mt-1">Your preview will appear here in real-time</p>
                </div>
              )}
          </div>
        </div>
      </div>
    )
  }
)

PreviewPanel.displayName = "PreviewPanel"
