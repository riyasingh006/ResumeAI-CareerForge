"use client"

import React from "react"
import { Mail, Phone, MapPin, Link2, GitFork, Globe, Award, Star, CheckCircle2, BookOpen, Languages, FileText } from "lucide-react"
import type { ResumeData, CustomSectionData } from "@/types"
import type { TemplateConfig } from "@/lib/resume-templates"
import { FONT_PRESETS } from "@/lib/resume-templates"

interface PreviewPanelProps {
  data: ResumeData
  template: TemplateConfig
  fontFamily?: string
  fontSize?: number
  lineHeight?: number
  letterSpacing?: number
  headingWeight?: number
  bodyWeight?: number
  sectionSpacing?: number
  paragraphSpacing?: number
  primaryColor?: string
  headerStyle?: string
  sectionStyle?: string
  skillStyle?: string
  experienceLayout?: string
  educationLayout?: string
  projectLayout?: string
  certificationLayout?: string
  layout?: string
  customSections?: CustomSectionData[]
  sectionOrder?: string[]
  photoURL?: string
  photoStyle?: string
}

function SectionTitle({ title, style, color }: { title: string; style: string; color: string }) {
  const base = "text-sm font-bold uppercase tracking-wider pb-1 mb-3"
  switch (style) {
    case "left-border":
      return (
        <div className="flex items-center gap-3 mb-3">
          <div className="w-1 h-5 rounded-full" style={{ backgroundColor: color }} />
          <h2 className={`${base} pb-0 mb-0`}>{title}</h2>
        </div>
      )
    case "icons":
      return (
        <div className="flex items-center gap-2 mb-3">
          <div className="p-1 rounded" style={{ backgroundColor: `${color}20` }}>
            <FileText className="h-3 w-3" style={{ color }} />
          </div>
          <h2 className={`${base} pb-0 mb-0`}>{title}</h2>
        </div>
      )
    case "colored-strip":
      return (
        <div className="mb-3">
          <div className="px-3 py-1.5 rounded-sm" style={{ backgroundColor: `${color}15` }}>
            <h2 className={`${base} pb-0 mb-0`} style={{ color }}>{title}</h2>
          </div>
        </div>
      )
    case "blocks":
      return (
        <div className="mb-3">
          <h2 className={`${base} pb-0 mb-0 inline-block px-3 py-1 rounded-sm text-white`} style={{ backgroundColor: color }}>{title}</h2>
        </div>
      )
    case "gold-accent":
      return (
        <div className="flex items-center gap-3 mb-3">
          <div className="h-px flex-1" style={{ backgroundColor: `${color}40` }} />
          <h2 className={`${base} pb-0 mb-0`} style={{ color }}>{title}</h2>
          <div className="h-px flex-1" style={{ backgroundColor: `${color}40` }} />
        </div>
      )
    case "simple-lines":
      return (
        <div className="mb-3">
          <h2 className={`${base} pb-0 mb-0`} style={{ color }}>{title}</h2>
          <div className="h-px mt-1" style={{ backgroundColor: `${color}30` }} />
        </div>
      )
    default:
      return (
        <div className="mb-3">
          <h2 className={`${base} border-b-2 pb-1`} style={{ color, borderColor: `${color}30` }}>{title}</h2>
        </div>
      )
  }
}

function SkillBadge({ name, color }: { name: string; color: string }) {
  return (
    <span
      className="inline-block px-2 py-0.5 text-[8pt] font-medium rounded mr-1 mb-1"
      style={{ backgroundColor: `${color}15`, color: color }}
    >
      {name}
    </span>
  )
}

function SkillPill({ name, color }: { name: string; color: string }) {
  return (
    <span
      className="inline-block px-3 py-0.5 text-[8.5pt] rounded-full font-medium mr-1.5 mb-1"
      style={{ backgroundColor: `${color}12`, color: color, border: `1px solid ${color}30` }}
    >
      {name}
    </span>
  )
}

function SkillProgress({ name, level, color }: { name: string; level: string; color: string }) {
  const pct = level === "expert" ? 100 : level === "advanced" ? 80 : level === "intermediate" ? 60 : 40
  return (
    <div className="mb-1.5">
      <div className="flex justify-between text-[9pt] mb-0.5">
        <span className="font-medium text-gray-800">{name}</span>
        <span className="text-gray-500">{level}</span>
      </div>
      <div className="h-1.5 w-full rounded-full" style={{ backgroundColor: `${color}15` }}>
        <div className="h-1.5 rounded-full transition-all" style={{ width: `${pct}%`, backgroundColor: color }} />
      </div>
    </div>
  )
}

function SkillCircular({ name, level, color }: { name: string; level: string; color: string }) {
  const pct = level === "expert" ? 100 : level === "advanced" ? 80 : level === "intermediate" ? 60 : 40
  return (
    <div className="flex flex-col items-center gap-1 min-w-[60px]">
      <div className="relative h-12 w-12">
        <svg className="h-12 w-12 -rotate-90" viewBox="0 0 36 36">
          <circle cx="18" cy="18" r="15.5" fill="none" stroke={`${color}15`} strokeWidth="3" />
          <circle cx="18" cy="18" r="15.5" fill="none" stroke={color} strokeWidth="3" strokeDasharray={`${pct} ${100 - pct}`} strokeLinecap="round" />
        </svg>
        <span className="absolute inset-0 flex items-center justify-center text-[7pt] font-bold" style={{ color }}>{pct}%</span>
      </div>
      <span className="text-[7pt] text-center leading-tight text-gray-700">{name}</span>
    </div>
  )
}

function SkillStars({ name, level }: { name: string; level: string }) {
  const stars = level === "expert" ? 5 : level === "advanced" ? 4 : level === "intermediate" ? 3 : 2
  return (
    <div className="flex items-center gap-1">
      <span className="text-[9pt] text-gray-800 min-w-[80px]">{name}</span>
      <div className="flex gap-0.5">
        {Array.from({ length: 5 }).map((_, i) => (
          <Star key={i} className={`h-2.5 w-2.5 ${i < stars ? "fill-amber-400 text-amber-400" : "text-gray-300"}`} />
        ))}
      </div>
    </div>
  )
}

function SkillDots({ name, level, color }: { name: string; level: string; color: string }) {
  const dots = level === "expert" ? 5 : level === "advanced" ? 4 : level === "intermediate" ? 3 : 2
  return (
    <div className="flex items-center gap-2">
      <span className="text-[9pt] text-gray-800">{name}</span>
      <div className="flex gap-0.5">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: i < dots ? color : `${color}20` }} />
        ))}
      </div>
    </div>
  )
}

function SkillsSection({
  skills,
  style,
  color,
}: {
  skills: ResumeData["skills"]
  style: string
  color: string
}) {
  if (!skills.length || !skills.some((c) => c.skills.length > 0)) return null

  switch (style) {
    case "progress-bars":
      return (
        <div className="space-y-2">
          {skills.map((cat, i) =>
            cat.skills.length > 0 ? (
              <div key={i}>
                <p className="font-bold text-[9.5pt] text-gray-800 mb-1">{cat.category}</p>
                {cat.skills.map((s, j) => (
                  <SkillProgress key={j} name={s.name} level={s.level} color={color} />
                ))}
              </div>
            ) : null
          )}
        </div>
      )
    case "circular":
      return (
        <div className="flex flex-wrap gap-4">
          {skills.map((cat, i) =>
            cat.skills.length > 0 ? (
              <div key={i} className="w-full">
                <p className="font-bold text-[9.5pt] text-gray-800 mb-2">{cat.category}</p>
                <div className="flex flex-wrap gap-3">
                  {cat.skills.map((s, j) => (
                    <SkillCircular key={j} name={s.name} level={s.level} color={color} />
                  ))}
                </div>
              </div>
            ) : null
          )}
        </div>
      )
    case "star-rating":
      return (
        <div className="space-y-1">
          {skills.map((cat, i) =>
            cat.skills.length > 0 ? (
              <div key={i}>
                <p className="font-bold text-[9.5pt] text-gray-800 mb-1">{cat.category}</p>
                <div className="space-y-0.5">
                  {cat.skills.map((s, j) => (
                    <SkillStars key={j} name={s.name} level={s.level} />
                  ))}
                </div>
              </div>
            ) : null
          )}
        </div>
      )
    case "dot-rating":
      return (
        <div className="space-y-1">
          {skills.map((cat, i) =>
            cat.skills.length > 0 ? (
              <div key={i} className="mb-2">
                <p className="font-bold text-[9.5pt] text-gray-800 mb-1">{cat.category}</p>
                <div className="space-y-0.5">
                  {cat.skills.map((s, j) => (
                    <SkillDots key={j} name={s.name} level={s.level} color={color} />
                  ))}
                </div>
              </div>
            ) : null
          )}
        </div>
      )
    case "percentage":
      return (
        <div className="space-y-2">
          {skills.map((cat, i) =>
            cat.skills.length > 0 ? (
              <div key={i}>
                <p className="font-bold text-[9.5pt] text-gray-800 mb-1.5">{cat.category}</p>
                <div className="space-y-1">
                  {cat.skills.map((s, j) => {
                    const pct = s.level === "expert" ? 100 : s.level === "advanced" ? 80 : s.level === "intermediate" ? 60 : 40
                    return (
                      <div key={j} className="flex items-center gap-2">
                        <span className="text-[9pt] text-gray-700 flex-1">{s.name}</span>
                        <div className="h-2 w-24 rounded-full" style={{ backgroundColor: `${color}15` }}>
                          <div className="h-2 rounded-full transition-all" style={{ width: `${pct}%`, backgroundColor: color }} />
                        </div>
                        <span className="text-[8pt] font-medium text-gray-500 w-7 text-right">{pct}%</span>
                      </div>
                    )
                  })}
                </div>
              </div>
            ) : null
          )}
        </div>
      )
    case "pills":
      return (
        <div className="space-y-2">
          {skills.map((cat, i) =>
            cat.skills.length > 0 ? (
              <div key={i}>
                <p className="font-bold text-[9.5pt] text-gray-800 mb-1">{cat.category}</p>
                <div className="flex flex-wrap">
                  {cat.skills.map((s, j) => (
                    <SkillPill key={j} name={s.name} color={color} />
                  ))}
                </div>
              </div>
            ) : null
          )}
        </div>
      )
    case "grouped":
      return (
        <div className="flex flex-wrap gap-2">
          {skills.map((cat, i) =>
            cat.skills.length > 0 ? (
              <div key={i} className="px-2 py-1.5 rounded" style={{ backgroundColor: `${color}08` }}>
                <p className="font-bold text-[8pt] mb-0.5" style={{ color }}>{cat.category}</p>
                <p className="text-[8pt] text-gray-700">{cat.skills.map((s) => s.name).join(", ")}</p>
              </div>
            ) : null
          )}
        </div>
      )
    case "columns":
      return (
        <div className="grid grid-cols-2 gap-x-4 gap-y-1">
          {skills.flatMap((cat) =>
            cat.skills.map((s, j) => (
              <div key={`${cat.category}-${j}`} className="flex items-center gap-1.5">
                <div className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: color }} />
                <span className="text-[9.5pt] text-gray-800">{s.name}</span>
              </div>
            ))
          )}
        </div>
      )
    default:
      return (
        <div className="space-y-1.5">
          {skills.map((cat, i) =>
            cat.skills.length > 0 ? (
              <div key={i}>
                <span className="font-bold text-[10pt] text-gray-900">{cat.category}: </span>
                <span className="text-[10pt] text-gray-700">
                  {cat.skills.map((s) => s.name).join(", ")}
                </span>
              </div>
            ) : null
          )}
        </div>
      )
  }
}

function ExperienceSection({
  experience,
  layout,
  color,
}: {
  experience: ResumeData["experience"]
  layout: string
  color: string
}) {
  if (!experience.length || !experience.some((e) => e.company || e.position)) return null

  switch (layout) {
    case "timeline":
      return (
        <div className="space-y-4">
          {experience.map((exp, i) =>
            (exp.company || exp.position) ? (
              <div key={i} className="relative pl-5">
                <div className="absolute left-0 top-1.5 h-2 w-2 rounded-full border-2" style={{ borderColor: color, backgroundColor: "white" }} />
                {i < experience.length - 1 && (
                  <div className="absolute left-[3px] top-4 bottom-0 w-0.5" style={{ backgroundColor: `${color}20` }} />
                )}
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-bold text-[10.5pt]" style={{ color: "#111827" }}>{exp.position}</h3>
                    <p className="font-medium text-[10pt]" style={{ color }}>{exp.company}{exp.location ? ` • ${exp.location}` : ""}</p>
                  </div>
                  <span className="text-[9pt] text-gray-500 whitespace-nowrap ml-2">
                    {exp.startDate && `${exp.startDate} - `}{exp.current ? "Present" : exp.endDate}
                  </span>
                </div>
                {exp.description && <p className="text-[10pt] text-gray-700 mt-1">{exp.description}</p>}
                {exp.highlights.length > 0 && (
                  <ul className="list-disc list-inside mt-1 space-y-0.5">
                    {exp.highlights.map((h, j) => <li key={j} className="text-[10pt] text-gray-700">{h}</li>)}
                  </ul>
                )}
              </div>
            ) : null
          )}
        </div>
      )
    case "cards":
      return (
        <div className="space-y-3">
          {experience.map((exp, i) =>
            (exp.company || exp.position) ? (
              <div key={i} className="p-3 rounded-lg border" style={{ borderColor: `${color}20`, backgroundColor: `${color}04` }}>
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-bold text-[10.5pt]" style={{ color: "#111827" }}>{exp.position}</h3>
                    <p className="font-medium text-[10pt]" style={{ color }}>{exp.company}{exp.location ? ` • ${exp.location}` : ""}</p>
                  </div>
                  <span className="text-[9pt] text-gray-500 whitespace-nowrap ml-2">
                    {exp.startDate && `${exp.startDate} - `}{exp.current ? "Present" : exp.endDate}
                  </span>
                </div>
                {exp.description && <p className="text-[10pt] text-gray-700 mt-1">{exp.description}</p>}
                {exp.highlights.length > 0 && (
                  <ul className="list-disc list-inside mt-1 space-y-0.5">
                    {exp.highlights.map((h, j) => <li key={j} className="text-[10pt] text-gray-700">{h}</li>)}
                  </ul>
                )}
              </div>
            ) : null
          )}
        </div>
      )
    case "company-left":
      return (
        <div className="space-y-4">
          {experience.map((exp, i) =>
            (exp.company || exp.position) ? (
              <div key={i}>
                <p className="font-bold text-[10pt]" style={{ color }}>{exp.company}{exp.location ? `, ${exp.location}` : ""}</p>
                <div className="flex justify-between items-start ml-0 mt-0.5">
                  <p className="font-semibold text-[10pt] text-gray-800">{exp.position}</p>
                  <span className="text-[9pt] text-gray-500 whitespace-nowrap ml-2">
                    {exp.startDate && `${exp.startDate} - `}{exp.current ? "Present" : exp.endDate}
                  </span>
                </div>
                {exp.description && <p className="text-[10pt] text-gray-700 mt-0.5">{exp.description}</p>}
                {exp.highlights.length > 0 && (
                  <ul className="list-disc list-inside mt-0.5 space-y-0.5">
                    {exp.highlights.map((h, j) => <li key={j} className="text-[10pt] text-gray-700">{h}</li>)}
                  </ul>
                )}
              </div>
            ) : null
          )}
        </div>
      )
    case "company-right":
      return (
        <div className="space-y-4">
          {experience.map((exp, i) =>
            (exp.company || exp.position) ? (
              <div key={i}>
                <div className="flex justify-between items-start">
                  <p className="font-semibold text-[10pt] text-gray-800">{exp.position}</p>
                  <p className="font-bold text-[10pt] text-right" style={{ color }}>{exp.company}</p>
                </div>
                <div className="flex justify-between items-start mt-0.5">
                  {exp.location && <span className="text-[9pt] text-gray-500">{exp.location}</span>}
                  <span className="text-[9pt] text-gray-500 whitespace-nowrap">
                    {exp.startDate && `${exp.startDate} - `}{exp.current ? "Present" : exp.endDate}
                  </span>
                </div>
                {exp.description && <p className="text-[10pt] text-gray-700 mt-0.5">{exp.description}</p>}
                {exp.highlights.length > 0 && (
                  <ul className="list-disc list-inside mt-0.5 space-y-0.5">
                    {exp.highlights.map((h, j) => <li key={j} className="text-[10pt] text-gray-700">{h}</li>)}
                  </ul>
                )}
              </div>
            ) : null
          )}
        </div>
      )
    case "modern-blocks":
      return (
        <div className="space-y-3">
          {experience.map((exp, i) =>
            (exp.company || exp.position) ? (
              <div key={i} className="border-l-2 pl-4" style={{ borderColor: color }}>
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-bold text-[10.5pt]" style={{ color: "#111827" }}>{exp.position}</h3>
                    <p className="font-medium text-[10pt]" style={{ color }}>{exp.company}</p>
                  </div>
                  <span className="text-[9pt] text-gray-500 whitespace-nowrap ml-2">
                    {exp.startDate && `${exp.startDate} - `}{exp.current ? "Present" : exp.endDate}
                  </span>
                </div>
                {exp.location && <p className="text-[9pt] text-gray-500">{exp.location}</p>}
                {exp.description && <p className="text-[10pt] text-gray-700 mt-1">{exp.description}</p>}
                {exp.highlights.length > 0 && (
                  <ul className="list-disc list-inside mt-1 space-y-0.5">
                    {exp.highlights.map((h, j) => <li key={j} className="text-[10pt] text-gray-700">{h}</li>)}
                  </ul>
                )}
              </div>
            ) : null
          )}
        </div>
      )
    case "compact":
      return (
        <div className="space-y-2">
          {experience.map((exp, i) =>
            (exp.company || exp.position) ? (
              <div key={i}>
                <div className="flex justify-between items-baseline">
                  <div className="flex items-baseline gap-2">
                    <h3 className="font-bold text-[10pt]" style={{ color: "#111827" }}>{exp.position}</h3>
                    <p className="font-medium text-[9.5pt]" style={{ color }}>{exp.company}</p>
                  </div>
                  <span className="text-[8.5pt] text-gray-500 whitespace-nowrap ml-2">
                    {exp.startDate && `${exp.startDate} - `}{exp.current ? "Present" : exp.endDate}
                  </span>
                </div>
                {exp.highlights.length > 0 && (
                  <p className="text-[9.5pt] text-gray-700 mt-0.5">{exp.highlights.join(" • ")}</p>
                )}
              </div>
            ) : null
          )}
        </div>
      )
    default:
      return (
        <div className="space-y-3">
          {experience.map((exp, i) =>
            (exp.company || exp.position) ? (
              <div key={i}>
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-bold text-[10.5pt]" style={{ color: "#111827" }}>{exp.position}</h3>
                    <p className="font-medium text-[10pt]" style={{ color }}>{exp.company}{exp.location ? ` • ${exp.location}` : ""}</p>
                  </div>
                  <span className="text-[9pt] text-gray-500 whitespace-nowrap ml-2">
                    {exp.startDate && `${exp.startDate} - `}{exp.current ? "Present" : exp.endDate}
                  </span>
                </div>
                {exp.description && <p className="text-[10pt] text-gray-700 mt-1">{exp.description}</p>}
                {exp.highlights.length > 0 && (
                  <ul className="list-disc list-inside mt-1 space-y-0.5">
                    {exp.highlights.map((h, j) => <li key={j} className="text-[10pt] text-gray-700">{h}</li>)}
                  </ul>
                )}
              </div>
            ) : null
          )}
        </div>
      )
  }
}

function EducationSection({
  education,
  layout,
  color,
}: {
  education: ResumeData["education"]
  layout: string
  color: string
}) {
  if (!education.length || !education.some((e) => e.institution || e.degree)) return null

  switch (layout) {
    case "timeline":
      return (
        <div className="space-y-3">
          {education.map((edu, i) =>
            (edu.institution || edu.degree) ? (
              <div key={i} className="relative pl-5">
                <div className="absolute left-0 top-1.5 h-2 w-2 rounded-full border-2" style={{ borderColor: color, backgroundColor: "white" }} />
                {i < education.length - 1 && (
                  <div className="absolute left-[3px] top-4 bottom-0 w-0.5" style={{ backgroundColor: `${color}20` }} />
                )}
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-bold text-[10.5pt]" style={{ color: "#111827" }}>{edu.degree}{edu.field ? ` in ${edu.field}` : ""}</h3>
                    <p className="font-medium text-[10pt]" style={{ color }}>{edu.institution}</p>
                  </div>
                  <span className="text-[9pt] text-gray-500 whitespace-nowrap ml-2">{edu.startDate && `${edu.startDate} - `}{edu.endDate}</span>
                </div>
                {edu.gpa && <p className="text-[10pt] text-gray-600">GPA: {edu.gpa}</p>}
                {edu.highlights.length > 0 && (
                  <ul className="list-disc list-inside mt-0.5 space-y-0.5">
                    {edu.highlights.map((h, j) => <li key={j} className="text-[10pt] text-gray-700">{h}</li>)}
                  </ul>
                )}
              </div>
            ) : null
          )}
        </div>
      )
    case "cards":
      return (
        <div className="space-y-3">
          {education.map((edu, i) =>
            (edu.institution || edu.degree) ? (
              <div key={i} className="p-3 rounded-lg border" style={{ borderColor: `${color}20`, backgroundColor: `${color}04` }}>
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-bold text-[10.5pt]" style={{ color: "#111827" }}>{edu.degree}{edu.field ? ` in ${edu.field}` : ""}</h3>
                    <p className="font-medium text-[10pt]" style={{ color }}>{edu.institution}</p>
                  </div>
                  <span className="text-[9pt] text-gray-500 whitespace-nowrap ml-2">{edu.startDate && `${edu.startDate} - `}{edu.endDate}</span>
                </div>
                {edu.gpa && <p className="text-[10pt] text-gray-600">GPA: {edu.gpa}</p>}
                {edu.highlights.length > 0 && (
                  <ul className="list-disc list-inside mt-0.5 space-y-0.5">
                    {edu.highlights.map((h, j) => <li key={j} className="text-[10pt] text-gray-700">{h}</li>)}
                  </ul>
                )}
              </div>
            ) : null
          )}
        </div>
      )
    case "university-style":
      return (
        <div className="space-y-4">
          {education.map((edu, i) =>
            (edu.institution || edu.degree) ? (
              <div key={i}>
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-bold text-[11pt]" style={{ color: "#111827" }}>{edu.institution}</h3>
                    <p className="text-[10pt] text-gray-700">{edu.degree}{edu.field ? ` in ${edu.field}` : ""}</p>
                  </div>
                  <span className="text-[9pt] text-gray-500 whitespace-nowrap ml-2">{edu.endDate || edu.startDate}</span>
                </div>
                {edu.gpa && <p className="text-[10pt] text-gray-600 mt-0.5">GPA: {edu.gpa}</p>}
                {edu.highlights.length > 0 && (
                  <ul className="list-disc list-inside mt-0.5 space-y-0.5">
                    {edu.highlights.map((h, j) => <li key={j} className="text-[10pt] text-gray-700">{h}</li>)}
                  </ul>
                )}
              </div>
            ) : null
          )}
        </div>
      )
    case "compact":
      return (
        <div className="space-y-1.5">
          {education.map((edu, i) =>
            (edu.institution || edu.degree) ? (
              <div key={i} className="flex justify-between items-baseline">
                <div className="flex items-baseline gap-2">
                  <h3 className="font-bold text-[10pt]" style={{ color: "#111827" }}>{edu.degree}{edu.field ? `, ${edu.field}` : ""}</h3>
                  <p className="text-[9.5pt]" style={{ color }}>{edu.institution}</p>
                </div>
                <span className="text-[8.5pt] text-gray-500 whitespace-nowrap ml-2">{edu.endDate || edu.startDate}</span>
              </div>
            ) : null
          )}
        </div>
      )
    default:
      return (
        <div className="space-y-3">
          {education.map((edu, i) =>
            (edu.institution || edu.degree) ? (
              <div key={i}>
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-bold text-[10.5pt]" style={{ color: "#111827" }}>{edu.degree}{edu.field ? ` in ${edu.field}` : ""}</h3>
                    <p className="font-medium text-[10pt]" style={{ color }}>{edu.institution}</p>
                  </div>
                  <span className="text-[9pt] text-gray-500 whitespace-nowrap ml-2">{edu.startDate && `${edu.startDate} - `}{edu.endDate}</span>
                </div>
                {edu.gpa && <p className="text-[10pt] text-gray-600">GPA: {edu.gpa}</p>}
                {edu.highlights.length > 0 && (
                  <ul className="list-disc list-inside mt-0.5 space-y-0.5">
                    {edu.highlights.map((h, j) => <li key={j} className="text-[10pt] text-gray-700">{h}</li>)}
                  </ul>
                )}
              </div>
            ) : null
          )}
        </div>
      )
  }
}

function ProjectsSection({
  projects,
  layout,
  color,
}: {
  projects: ResumeData["projects"]
  layout: string
  color: string
}) {
  if (!projects.length || !projects.some((p) => p.name)) return null

  switch (layout) {
    case "grid":
      return (
        <div className="grid grid-cols-2 gap-3">
          {projects.map((proj, i) =>
            proj.name ? (
              <div key={i} className="p-3 rounded-lg border" style={{ borderColor: `${color}15` }}>
                <h3 className="font-bold text-[10pt]" style={{ color: "#111827" }}>{proj.name}</h3>
                {proj.description && <p className="text-[9.5pt] text-gray-700 mt-0.5">{proj.description}</p>}
                {proj.technologies.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-1">
                    {proj.technologies.map((tech, j) => <SkillBadge key={j} name={tech} color={color} />)}
                  </div>
                )}
              </div>
            ) : null
          )}
        </div>
      )
    case "featured":
      return (
        <div className="space-y-3">
          {projects.map((proj, i) =>
            proj.name ? (
              <div key={i} className="flex gap-3">
                <div className="w-1 shrink-0 rounded-full" style={{ backgroundColor: color }} />
                <div className="flex-1">
                  <div className="flex justify-between items-start">
                    <h3 className="font-bold text-[10.5pt]" style={{ color: "#111827" }}>{proj.name}</h3>
                    <div className="flex gap-2 text-[8pt]">
                      {proj.url && <span style={{ color }}>{proj.url}</span>}
                      {proj.github && <span style={{ color }}>{proj.github}</span>}
                    </div>
                  </div>
                  {proj.description && <p className="text-[10pt] text-gray-700 mt-0.5">{proj.description}</p>}
                  {proj.technologies.length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-1">
                      {proj.technologies.map((tech, j) => <SkillPill key={j} name={tech} color={color} />)}
                    </div>
                  )}
                  {proj.highlights.length > 0 && (
                    <ul className="list-disc list-inside mt-0.5 space-y-0.5">
                      {proj.highlights.map((h, j) => <li key={j} className="text-[10pt] text-gray-700">{h}</li>)}
                    </ul>
                  )}
                </div>
              </div>
            ) : null
          )}
        </div>
      )
    case "timeline":
      return (
        <div className="space-y-3">
          {projects.map((proj, i) =>
            proj.name ? (
              <div key={i} className="relative pl-5">
                <div className="absolute left-0 top-1.5 h-2 w-2 rounded-full border-2" style={{ borderColor: color, backgroundColor: "white" }} />
                <h3 className="font-bold text-[10.5pt]" style={{ color: "#111827" }}>{proj.name}</h3>
                {proj.description && <p className="text-[10pt] text-gray-700 mt-0.5">{proj.description}</p>}
                {proj.technologies.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-1">
                    {proj.technologies.map((tech, j) => <SkillBadge key={j} name={tech} color={color} />)}
                  </div>
                )}
              </div>
            ) : null
          )}
        </div>
      )
    default:
      return (
        <div className="space-y-3">
          {projects.map((proj, i) =>
            proj.name ? (
              <div key={i}>
                <div className="flex justify-between items-start">
                  <h3 className="font-bold text-[10.5pt]" style={{ color: "#111827" }}>{proj.name}</h3>
                  <div className="flex gap-2 text-[9pt]">
                    {proj.url && <span style={{ color }}>{proj.url}</span>}
                    {proj.github && <span style={{ color }}>{proj.github}</span>}
                  </div>
                </div>
                {proj.description && <p className="text-[10pt] text-gray-700 mt-0.5">{proj.description}</p>}
                {proj.technologies.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-1">
                    {proj.technologies.map((tech, j) => <SkillBadge key={j} name={tech} color={color} />)}
                  </div>
                )}
                {proj.highlights.length > 0 && (
                  <ul className="list-disc list-inside mt-0.5 space-y-0.5">
                    {proj.highlights.map((h, j) => <li key={j} className="text-[10pt] text-gray-700">{h}</li>)}
                  </ul>
                )}
              </div>
            ) : null
          )}
        </div>
      )
  }
}

function CertificationsSection({
  certifications,
  layout,
  color,
}: {
  certifications: ResumeData["certifications"]
  layout: string
  color: string
}) {
  if (!certifications.length || !certifications.some((c) => c.name)) return null

  switch (layout) {
    case "grid":
      return (
        <div className="grid grid-cols-2 gap-2">
          {certifications.map((cert, i) =>
            cert.name ? (
              <div key={i} className="p-2.5 rounded-lg border" style={{ borderColor: `${color}15` }}>
                <p className="font-bold text-[9.5pt]" style={{ color: "#111827" }}>{cert.name}</p>
                {cert.issuer && <p className="text-[9pt] text-gray-600">{cert.issuer}</p>}
                {cert.date && <p className="text-[8.5pt] text-gray-500">{cert.date}</p>}
              </div>
            ) : null
          )}
        </div>
      )
    case "icon-list":
      return (
        <div className="space-y-1.5">
          {certifications.map((cert, i) =>
            cert.name ? (
              <div key={i} className="flex items-center gap-2">
                <Award className="h-3.5 w-3.5 shrink-0" style={{ color }} />
                <div className="flex items-baseline gap-1.5">
                  <span className="font-bold text-[10pt]" style={{ color: "#111827" }}>{cert.name}</span>
                  {cert.issuer && <span className="text-[9.5pt] text-gray-600">— {cert.issuer}</span>}
                  {cert.date && <span className="text-[8.5pt] text-gray-500">({cert.date})</span>}
                </div>
              </div>
            ) : null
          )}
        </div>
      )
    case "cards":
      return (
        <div className="space-y-2">
          {certifications.map((cert, i) =>
            cert.name ? (
              <div key={i} className="p-3 rounded-lg border" style={{ borderColor: `${color}15`, backgroundColor: `${color}04` }}>
                <div className="flex justify-between items-center">
                  <div>
                    <span className="font-bold text-[10pt]" style={{ color: "#111827" }}>{cert.name}</span>
                    {cert.issuer && <span className="text-[9.5pt] text-gray-600"> — {cert.issuer}</span>}
                  </div>
                  {cert.date && <span className="text-[9pt] text-gray-500 whitespace-nowrap ml-2">{cert.date}</span>}
                </div>
              </div>
            ) : null
          )}
        </div>
      )
    case "timeline":
      return (
        <div className="space-y-2">
          {certifications.map((cert, i) =>
            cert.name ? (
              <div key={i} className="relative pl-5">
                <div className="absolute left-0 top-1.5 h-2 w-2 rounded-full border-2" style={{ borderColor: color, backgroundColor: "white" }} />
                <div className="flex justify-between items-start">
                  <div>
                    <span className="font-bold text-[10pt]" style={{ color: "#111827" }}>{cert.name}</span>
                    {cert.issuer && <span className="text-[9.5pt] text-gray-600"> — {cert.issuer}</span>}
                  </div>
                  {cert.date && <span className="text-[9pt] text-gray-500 whitespace-nowrap ml-2">{cert.date}</span>}
                </div>
              </div>
            ) : null
          )}
        </div>
      )
    default:
      return (
        <div className="space-y-1.5">
          {certifications.map((cert, i) =>
            cert.name ? (
              <div key={i} className="flex justify-between items-center">
                <div>
                  <span className="font-bold text-[10pt]" style={{ color: "#111827" }}>{cert.name}</span>
                  {cert.issuer && <span className="text-[10pt] text-gray-600"> — {cert.issuer}</span>}
                </div>
                {cert.date && <span className="text-[9pt] text-gray-500 whitespace-nowrap ml-2">{cert.date}</span>}
              </div>
            ) : null
          )}
        </div>
      )
  }
}

export const PreviewPanel = React.forwardRef<HTMLDivElement, PreviewPanelProps>(
  (
    {
      data,
      template,
      fontFamily,
      fontSize,
      lineHeight,
      letterSpacing,
      sectionSpacing,
      primaryColor,
      headerStyle,
      sectionStyle,
      skillStyle,
      experienceLayout,
      educationLayout,
      projectLayout,
      certificationLayout,
      layout,
      customSections,
      sectionOrder,
      photoURL,
      photoStyle,
    },
    ref
  ) => {
    const t = template

    const activeFontFamily = fontFamily
      ? FONT_PRESETS[fontFamily] || fontFamily
      : FONT_PRESETS[t.font.family] || "'Inter', sans-serif"

    const activeFontSize = fontSize ? `${fontSize}pt` : "10pt"
    const activeLineHeight = lineHeight || 1.5
    const activeLetterSpacing = letterSpacing || 0
    const activeSectionSpacing = sectionSpacing !== undefined ? sectionSpacing : 5
    const activePrimary = primaryColor || t.colors.primary
    const activeHeaderStyle = headerStyle || t.headerStyle
    const activeSectionStyle = sectionStyle || t.sectionStyle
    const activeSkillStyle = skillStyle || t.skillStyle
    const activeExpLayout = experienceLayout || t.experienceLayout
    const activeEduLayout = educationLayout || t.educationLayout
    const activeProjLayout = projectLayout || t.projectLayout
    const activeCertLayout = certificationLayout || t.certificationLayout
    const activeLayout = layout || t.layout
    const activePhotoStyle = photoStyle || "circle"

    const { personalInfo, education, experience, skills, projects, certifications, achievements, languages, publications } = data

    const headerContent = (
      <div style={{ backgroundColor: activePrimary, color: "#ffffff" }} className="px-8 py-6">
        {activeHeaderStyle === "centered" && (
          <div className="text-center">
            {photoURL && (
              <div className="flex justify-center mb-3">
                <div className={`h-16 w-16 overflow-hidden ${activePhotoStyle === "circle" ? "rounded-full" : activePhotoStyle === "square" ? "rounded" : "rounded-lg"} border-2 border-white/30`}>
                  <img src={photoURL} alt="" className="h-full w-full object-cover" />
                </div>
              </div>
            )}
            <h1 className="text-2xl font-bold tracking-wide">{personalInfo.name || "Your Name"}</h1>
            <div className="flex flex-wrap justify-center items-center gap-x-4 gap-y-1 mt-2 text-sm opacity-90">
              {personalInfo.email && <span className="flex items-center gap-1"><Mail className="h-3 w-3" />{personalInfo.email}</span>}
              {personalInfo.phone && <span className="flex items-center gap-1"><Phone className="h-3 w-3" />{personalInfo.phone}</span>}
              {personalInfo.location && <span className="flex items-center gap-1"><MapPin className="h-3 w-3" />{personalInfo.location}</span>}
              {personalInfo.linkedin && <span className="flex items-center gap-1"><Link2 className="h-3 w-3" />LinkedIn</span>}
              {personalInfo.github && <span className="flex items-center gap-1"><GitFork className="h-3 w-3" />GitHub</span>}
              {personalInfo.portfolio && <span className="flex items-center gap-1"><Globe className="h-3 w-3" />Portfolio</span>}
            </div>
          </div>
        )}

        {activeHeaderStyle === "left" && (
          <div>
            <h1 className="text-2xl font-bold tracking-wide">{personalInfo.name || "Your Name"}</h1>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-2 text-sm opacity-90">
              {personalInfo.email && <span className="flex items-center gap-1"><Mail className="h-3 w-3" />{personalInfo.email}</span>}
              {personalInfo.phone && <span className="flex items-center gap-1"><Phone className="h-3 w-3" />{personalInfo.phone}</span>}
              {personalInfo.location && <span className="flex items-center gap-1"><MapPin className="h-3 w-3" />{personalInfo.location}</span>}
              {personalInfo.linkedin && <span className="flex items-center gap-1"><Link2 className="h-3 w-3" />LinkedIn</span>}
              {personalInfo.github && <span className="flex items-center gap-1"><GitFork className="h-3 w-3" />GitHub</span>}
              {personalInfo.portfolio && <span className="flex items-center gap-1"><Globe className="h-3 w-3" />Portfolio</span>}
            </div>
          </div>
        )}

        {activeHeaderStyle === "split" && (
          <div className="flex items-start justify-between">
            <div>
              <h1 className="text-2xl font-bold tracking-wide">{personalInfo.name || "Your Name"}</h1>
              <p className="text-sm opacity-80 mt-0.5">{personalInfo.summary?.slice(0, 100)}</p>
            </div>
            <div className="text-right text-sm opacity-90 space-y-1">
              {personalInfo.email && <p className="flex items-center gap-1 justify-end"><Mail className="h-3 w-3" />{personalInfo.email}</p>}
              {personalInfo.phone && <p className="flex items-center gap-1 justify-end"><Phone className="h-3 w-3" />{personalInfo.phone}</p>}
              {personalInfo.location && <p className="flex items-center gap-1 justify-end"><MapPin className="h-3 w-3" />{personalInfo.location}</p>}
              {(personalInfo.linkedin || personalInfo.github || personalInfo.portfolio) && (
                <div className="flex gap-3 justify-end mt-1">
                  {personalInfo.linkedin && <Link2 className="h-3 w-3" />}
                  {personalInfo.github && <GitFork className="h-3 w-3" />}
                  {personalInfo.portfolio && <Globe className="h-3 w-3" />}
                </div>
              )}
            </div>
          </div>
        )}

        {activeHeaderStyle === "gradient" && (
          <div className="text-center">
            <h1 className="text-2xl font-bold tracking-wide">{personalInfo.name || "Your Name"}</h1>
            <div className="flex flex-wrap justify-center items-center gap-x-4 gap-y-1 mt-2 text-sm opacity-90">
              {personalInfo.email && <span className="flex items-center gap-1"><Mail className="h-3 w-3" />{personalInfo.email}</span>}
              {personalInfo.phone && <span className="flex items-center gap-1"><Phone className="h-3 w-3" />{personalInfo.phone}</span>}
              {personalInfo.location && <span className="flex items-center gap-1"><MapPin className="h-3 w-3" />{personalInfo.location}</span>}
              {personalInfo.linkedin && <span className="flex items-center gap-1"><Link2 className="h-3 w-3" />LinkedIn</span>}
              {personalInfo.github && <span className="flex items-center gap-1"><GitFork className="h-3 w-3" />GitHub</span>}
              {personalInfo.portfolio && <span className="flex items-center gap-1"><Globe className="h-3 w-3" />Portfolio</span>}
            </div>
          </div>
        )}

        {activeHeaderStyle === "minimal" && (
          <div>
            <h1 className="text-xl font-bold tracking-tight">{personalInfo.name || "Your Name"}</h1>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 mt-1 text-xs opacity-80">
              {personalInfo.email && <span>{personalInfo.email}</span>}
              {personalInfo.phone && <span>{personalInfo.phone}</span>}
              {personalInfo.location && <span>{personalInfo.location}</span>}
              {personalInfo.linkedin && <span>LinkedIn</span>}
              {personalInfo.github && <span>GitHub</span>}
            </div>
          </div>
        )}

        {activeHeaderStyle === "banner" && (
          <div className="relative">
            <div className="absolute inset-0" style={{ backgroundColor: "rgba(0,0,0,0.1)" }} />
            <div className="relative flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold tracking-wide">{personalInfo.name || "Your Name"}</h1>
                {personalInfo.summary && <p className="text-sm opacity-80 mt-1 max-w-lg">{personalInfo.summary.slice(0, 150)}</p>}
              </div>
              <div className="text-right text-sm opacity-90 space-y-0.5">
                {personalInfo.email && <p>{personalInfo.email}</p>}
                {personalInfo.phone && <p>{personalInfo.phone}</p>}
                {personalInfo.location && <p>{personalInfo.location}</p>}
              </div>
            </div>
          </div>
        )}

        {activeHeaderStyle === "executive" && (
          <div className="flex items-center gap-6">
            {photoURL && (
              <div className={`h-16 w-16 shrink-0 overflow-hidden ${activePhotoStyle === "circle" ? "rounded-full" : activePhotoStyle === "square" ? "rounded" : "rounded-lg"} border-2 border-white/40`}>
                <img src={photoURL} alt="" className="h-full w-full object-cover" />
              </div>
            )}
            <div className="flex-1">
              <h1 className="text-2xl font-bold tracking-wide">{personalInfo.name || "Your Name"}</h1>
              <p className="text-sm opacity-80 mt-0.5">{personalInfo.summary?.slice(0, 120)}</p>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-2 text-sm opacity-80">
                {personalInfo.email && <span className="flex items-center gap-1"><Mail className="h-3 w-3" />{personalInfo.email}</span>}
                {personalInfo.phone && <span className="flex items-center gap-1"><Phone className="h-3 w-3" />{personalInfo.phone}</span>}
                {personalInfo.location && <span className="flex items-center gap-1"><MapPin className="h-3 w-3" />{personalInfo.location}</span>}
              </div>
            </div>
          </div>
        )}

        {activeHeaderStyle === "icon" && (
          <div className="flex items-center gap-4">
            <div className="p-3 rounded-lg" style={{ backgroundColor: "rgba(255,255,255,0.15)" }}>
              <FileText className="h-8 w-8" />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-wide">{personalInfo.name || "Your Name"}</h1>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-1 text-sm opacity-90">
                {personalInfo.email && <span className="flex items-center gap-1"><Mail className="h-3 w-3" />{personalInfo.email}</span>}
                {personalInfo.phone && <span className="flex items-center gap-1"><Phone className="h-3 w-3" />{personalInfo.phone}</span>}
                {personalInfo.location && <span className="flex items-center gap-1"><MapPin className="h-3 w-3" />{personalInfo.location}</span>}
              </div>
            </div>
          </div>
        )}

        {activeHeaderStyle === "photo-left" && (
          <div className="flex items-center gap-5">
            {photoURL && (
              <div className={`h-20 w-20 shrink-0 overflow-hidden ${activePhotoStyle === "circle" ? "rounded-full" : activePhotoStyle === "square" ? "rounded-xl" : "rounded-lg"} border-2 border-white/30`}>
                <img src={photoURL} alt="" className="h-full w-full object-cover" />
              </div>
            )}
            {!photoURL && (
              <div className={`h-20 w-20 shrink-0 flex items-center justify-center text-2xl font-bold ${activePhotoStyle === "circle" ? "rounded-full" : activePhotoStyle === "square" ? "rounded-xl" : "rounded-lg"}`} style={{ backgroundColor: "rgba(255,255,255,0.2)" }}>
                {personalInfo.name?.charAt(0) || "?"}
              </div>
            )}
            <div>
              <h1 className="text-2xl font-bold tracking-wide">{personalInfo.name || "Your Name"}</h1>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-1 text-sm opacity-90">
                {personalInfo.email && <span className="flex items-center gap-1"><Mail className="h-3 w-3" />{personalInfo.email}</span>}
                {personalInfo.phone && <span className="flex items-center gap-1"><Phone className="h-3 w-3" />{personalInfo.phone}</span>}
                {personalInfo.location && <span className="flex items-center gap-1"><MapPin className="h-3 w-3" />{personalInfo.location}</span>}
              </div>
            </div>
          </div>
        )}
      </div>
    )

    const sectionElements: { id: string; element: React.ReactNode }[] = []

    const addSection = (id: string, title: string, content: React.ReactNode) => {
      if (content) {
        sectionElements.push({ id, element: <section key={id}>{content}</section> })
      }
    }

    addSection(
      "summary",
      "Professional Summary",
      personalInfo.summary ? (
        <>
          <SectionTitle title="Professional Summary" style={activeSectionStyle} color={activePrimary} />
          <p className="text-[10pt] leading-relaxed text-gray-700 whitespace-pre-line">{personalInfo.summary}</p>
        </>
      ) : null
    )

    addSection(
      "experience",
      "Work Experience",
      experience.length > 0 && experience.some((e) => e.company || e.position) ? (
        <>
          <SectionTitle title="Work Experience" style={activeSectionStyle} color={activePrimary} />
          <ExperienceSection experience={experience} layout={activeExpLayout} color={activePrimary} />
        </>
      ) : null
    )

    addSection(
      "education",
      "Education",
      education.length > 0 && education.some((e) => e.institution || e.degree) ? (
        <>
          <SectionTitle title="Education" style={activeSectionStyle} color={activePrimary} />
          <EducationSection education={education} layout={activeEduLayout} color={activePrimary} />
        </>
      ) : null
    )

    addSection(
      "skills",
      "Skills",
      skills.length > 0 && skills.some((c) => c.skills.length > 0) ? (
        <>
          <SectionTitle title="Skills" style={activeSectionStyle} color={activePrimary} />
          <SkillsSection skills={skills} style={activeSkillStyle} color={activePrimary} />
        </>
      ) : null
    )

    addSection(
      "projects",
      "Projects",
      projects.length > 0 && projects.some((p) => p.name) ? (
        <>
          <SectionTitle title="Projects" style={activeSectionStyle} color={activePrimary} />
          <ProjectsSection projects={projects} layout={activeProjLayout} color={activePrimary} />
        </>
      ) : null
    )

    addSection(
      "certifications",
      "Certifications",
      certifications.length > 0 && certifications.some((c) => c.name) ? (
        <>
          <SectionTitle title="Certifications" style={activeSectionStyle} color={activePrimary} />
          <CertificationsSection certifications={certifications} layout={activeCertLayout} color={activePrimary} />
        </>
      ) : null
    )

    addSection(
      "achievements",
      "Achievements",
      achievements && achievements.length > 0 ? (
        <>
          <SectionTitle title="Achievements" style={activeSectionStyle} color={activePrimary} />
          <ul className="list-disc list-inside space-y-0.5">
            {achievements.map((a, i) => <li key={i} className="text-[10pt] text-gray-700">{a}</li>)}
          </ul>
        </>
      ) : null
    )

    addSection(
      "languages",
      "Languages",
      languages && languages.length > 0 ? (
        <>
          <SectionTitle title="Languages" style={activeSectionStyle} color={activePrimary} />
          <div className="flex flex-wrap gap-2">
            {languages.map((lang, i) => (
              <span key={i} className="flex items-center gap-1.5 text-[10pt] text-gray-700">
                <Languages className="h-3.5 w-3.5" style={{ color: activePrimary }} />
                {lang}
              </span>
            ))}
          </div>
        </>
      ) : null
    )

    addSection(
      "publications",
      "Publications",
      publications && publications.length > 0 ? (
        <>
          <SectionTitle title="Publications" style={activeSectionStyle} color={activePrimary} />
          <ul className="list-disc list-inside space-y-0.5">
            {publications.map((p, i) => <li key={i} className="text-[10pt] text-gray-700">{p}</li>)}
          </ul>
        </>
      ) : null
    )

    if (customSections) {
      customSections.forEach((cs) => {
        if (cs.visible && cs.items && cs.items.length > 0) {
          addSection(
            cs.id,
            cs.title,
            <>
              <SectionTitle title={cs.title} style={activeSectionStyle} color={activePrimary} />
              <ul className="list-disc list-inside space-y-0.5">
                {cs.items.map((item, i) => <li key={i} className="text-[10pt] text-gray-700">{item}</li>)}
              </ul>
            </>
          )
        }
      })
    }

    if (sectionOrder && sectionOrder.length > 0) {
      sectionElements.sort((a, b) => sectionOrder.indexOf(a.id) - sectionOrder.indexOf(b.id))
    }

    const contentSection = (
      <div
        className="px-8 py-6"
        style={{
          paddingBottom: `${activeSectionSpacing * 4}px`,
        }}
      >
        <div
          className="space-y-5"
          style={{
            fontFamily: activeFontFamily,
            fontSize: activeFontSize,
            lineHeight: activeLineHeight,
            letterSpacing: `${activeLetterSpacing}px`,
          }}
        >
          {sectionElements.map((s) => s.element)}
        </div>
      </div>
    )

    const mainContent = activeLayout === "two-column" || activeLayout === "sidebar-left" ? (
      <div className="flex">
        <div className="w-1/3 px-6 py-6" style={{ backgroundColor: `${activePrimary}08` }}>
          <div
            className="space-y-5"
            style={{
              fontFamily: activeFontFamily,
              fontSize: activeFontSize,
              lineHeight: activeLineHeight,
              letterSpacing: `${activeLetterSpacing}px`,
            }}
          >
            {sectionElements.filter(s => ["skills", "languages", "certifications", "achievements"].includes(s.id)).map((s) => s.element)}
          </div>
        </div>
        <div className="w-2/3 px-8 py-6">
          <div
            className="space-y-5"
            style={{
              fontFamily: activeFontFamily,
              fontSize: activeFontSize,
              lineHeight: activeLineHeight,
              letterSpacing: `${activeLetterSpacing}px`,
            }}
          >
            {sectionElements.filter(s => !["skills", "languages", "certifications", "achievements"].includes(s.id)).map((s) => s.element)}
          </div>
        </div>
      </div>
    ) : contentSection

    const isEmpty =
      !personalInfo.name &&
      !personalInfo.summary &&
      experience.length === 0 &&
      education.length === 0 &&
      skills.length === 0 &&
      projects.length === 0 &&
      certifications.length === 0

    return (
      <div className="flex justify-center">
        <div
          ref={ref}
          className="w-full max-w-[210mm] bg-white text-gray-900 shadow-xl text-[10pt] leading-relaxed"
          style={{
            fontFamily: activeFontFamily,
            fontSize: activeFontSize,
            lineHeight: activeLineHeight,
            letterSpacing: `${activeLetterSpacing}px`,
          }}
        >
          {!isEmpty && headerContent}
          {!isEmpty && mainContent}
          {isEmpty && (
            <div className="flex flex-col items-center justify-center px-8 py-20 text-gray-400">
              <FileText className="h-12 w-12 mb-4 opacity-40" />
              <p className="text-lg">Start filling in your resume details</p>
              <p className="text-sm mt-1">Your preview will appear here in real-time</p>
            </div>
          )}
        </div>
      </div>
    )
  }
)

PreviewPanel.displayName = "PreviewPanel"
