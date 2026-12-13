import type { Metadata } from "next"
import { headers } from "next/headers"
import { notFound } from "next/navigation"
import { auth } from "@/lib/auth"
import { getSharedResumeByToken, isValidShareToken } from "@/lib/resumes/db"
import { recordResumeView } from "@/lib/analytics/db"
import {
  buildVisitorFingerprint,
  extractClientIp,
  isLikelyBot,
  utcDayKey,
} from "@/lib/analytics/view-tracking"
import type { ResumeData } from "@/types"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Shared Resume",
  robots: { index: false, follow: false },
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-8">
      <h2 className="mb-3 border-b border-gray-200 pb-2 text-sm font-bold uppercase tracking-wider text-violet-600 dark:border-white/10 dark:text-violet-400">
        {title}
      </h2>
      {children}
    </section>
  )
}

function renderResume(resume: ResumeData) {
  const info = resume.personalInfo ?? ({} as ResumeData["personalInfo"])
  const experience = resume.experience ?? []
  const education = resume.education ?? []
  const skills = resume.skills ?? []
  const projects = resume.projects ?? []
  const certifications = resume.certifications ?? []
  const achievements = resume.achievements ?? []
  const contact = [info.email, info.phone, info.location, info.linkedin, info.github, info.portfolio].filter(Boolean)

  return (
    <article className="rounded-2xl border border-gray-200 bg-white p-8 shadow-sm dark:border-white/10 dark:bg-white/[0.03]">
      <header>
        <h1 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-white">
          {info.name || resume.fileName || "Resume"}
        </h1>
        {contact.length > 0 && (
          <p className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs text-gray-500 dark:text-gray-400">
            {contact.map((line, i) => (
              <span key={i}>{line}</span>
            ))}
          </p>
        )}
      </header>

      {info.summary && (
        <Section title="Summary">
          <p className="whitespace-pre-line text-sm leading-relaxed text-gray-700 dark:text-gray-300">{info.summary}</p>
        </Section>
      )}

      {experience.length > 0 && (
        <Section title="Experience">
          <div className="space-y-4">
            {experience.map((exp, i) => (
              <div key={i}>
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="text-sm font-semibold text-gray-900 dark:text-white">
                    {exp.position}
                    {exp.company ? ` · ${exp.company}` : ""}
                  </h3>
                  <span className="text-xs text-gray-500 dark:text-gray-400">
                    {[exp.startDate, exp.current ? "Present" : exp.endDate].filter(Boolean).join(" – ")}
                  </span>
                </div>
                {exp.description && (
                  <p className="mt-1 whitespace-pre-line text-sm text-gray-700 dark:text-gray-300">{exp.description}</p>
                )}
                {exp.highlights?.length > 0 && (
                  <ul className="mt-1 list-disc space-y-1 pl-5 text-sm text-gray-700 dark:text-gray-300">
                    {exp.highlights.map((h, j) => (
                      <li key={j}>{h}</li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        </Section>
      )}

      {education.length > 0 && (
        <Section title="Education">
          <div className="space-y-3">
            {education.map((edu, i) => (
              <div key={i} className="flex flex-wrap items-baseline justify-between gap-2">
                <div>
                  <h3 className="text-sm font-semibold text-gray-900 dark:text-white">
                    {[edu.degree, edu.field].filter(Boolean).join(" in ")}
                  </h3>
                  <p className="text-xs text-gray-500 dark:text-gray-400">{edu.institution}</p>
                </div>
                <span className="text-xs text-gray-500 dark:text-gray-400">
                  {[edu.startDate, edu.endDate].filter(Boolean).join(" – ")}
                </span>
              </div>
            ))}
          </div>
        </Section>
      )}

      {skills.length > 0 && (
        <Section title="Skills">
          <div className="space-y-2">
            {skills.map((group, i) => (
              <div key={i} className="text-sm">
                {group.category && (
                  <span className="font-semibold text-gray-900 dark:text-white">{group.category}: </span>
                )}
                <span className="text-gray-700 dark:text-gray-300">
                  {(group.skills ?? []).map((s) => s.name).join(", ")}
                </span>
              </div>
            ))}
          </div>
        </Section>
      )}

      {projects.length > 0 && (
        <Section title="Projects">
          <div className="space-y-3">
            {projects.map((project, i) => (
              <div key={i}>
                <h3 className="text-sm font-semibold text-gray-900 dark:text-white">{project.name}</h3>
                {project.description && (
                  <p className="text-sm text-gray-700 dark:text-gray-300">{project.description}</p>
                )}
                {project.technologies?.length > 0 && (
                  <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">{project.technologies.join(" · ")}</p>
                )}
              </div>
            ))}
          </div>
        </Section>
      )}

      {certifications.length > 0 && (
        <Section title="Certifications">
          <ul className="list-disc space-y-1 pl-5 text-sm text-gray-700 dark:text-gray-300">
            {certifications.map((cert, i) => (
              <li key={i}>
                {cert.name}
                {cert.issuer ? ` — ${cert.issuer}` : ""}
              </li>
            ))}
          </ul>
        </Section>
      )}

      {achievements.length > 0 && (
        <Section title="Achievements">
          <ul className="list-disc space-y-1 pl-5 text-sm text-gray-700 dark:text-gray-300">
            {achievements.map((a, i) => (
              <li key={i}>{a}</li>
            ))}
          </ul>
        </Section>
      )}
    </article>
  )
}

export default async function SharedResumePage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params
  if (!isValidShareToken(token)) notFound()

  const shared = getSharedResumeByToken(token)
  if (!shared) notFound()

  const requestHeaders = await headers()
  try {
    const userAgent = requestHeaders.get("user-agent")
    if (!isLikelyBot(userAgent)) {
      const session = await auth.api.getSession({ headers: requestHeaders })
      const isOwner = session?.user?.id === shared.ownerId
      if (!isOwner) {
        const now = new Date()
        const day = utcDayKey(now)
        recordResumeView({
          resumeId: shared.resumeId,
          ownerId: shared.ownerId,
          visitorHash: buildVisitorFingerprint(extractClientIp(requestHeaders), userAgent ?? "", day),
          viewDay: day,
          viewedAt: now,
        })
      }
    }
  } catch (error: unknown) {
    console.error("[share] Failed to record view:", error instanceof Error ? error.message : error)
  }

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-10 dark:bg-gray-950 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-3xl">
        <div className="mb-5 flex items-center justify-between">
          <span className="text-sm font-semibold text-gray-500 dark:text-gray-400">
            <span className="bg-gradient-to-r from-violet-500 to-indigo-500 bg-clip-text text-transparent">ResumeAI</span>
            {" "}· Shared Resume
          </span>
        </div>
        {renderResume(shared.resume)}
        <p className="mt-6 text-center text-xs text-gray-400 dark:text-gray-500">
          Shared via ResumeAI. Only resumes explicitly made public are viewable here.
        </p>
      </div>
    </div>
  )
}
