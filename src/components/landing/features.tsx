"use client"

import { useRef } from "react"
import Link from "next/link"
import { motion, useInView } from "framer-motion"
import {
  Brain,
  Target,
  Briefcase,
  PenTool,
  MessageSquare,
  TrendingUp,
} from "lucide-react"

const featureData: Record<string, { title: string; desc: string }> = {
  ats: { title: "AI Resume Analysis", desc: "Deep AI-powered analysis of your resume content, structure, and impact. Get actionable insights to improve every section." },
  builder: { title: "ATS Score Engine", desc: "Ensure your resume passes Applicant Tracking Systems. We scan for formatting, keywords, and structural compliance." },
  cover: { title: "Smart Job Matching", desc: "Compare your resume against target job descriptions. See your match percentage and identify missing keywords." },
  interview: { title: "Cover Letter Generator", desc: "Generate tailored, professional cover letters for any role. AI-crafted to complement your resume and highlight your strengths." },
  analytics: { title: "Interview Prep", desc: "Practice with AI-generated interview questions based on your resume and target role. Get feedback on your responses." },
  skillgap: { title: "Skill Gap Analysis", desc: "Identify missing skills for your target roles. Get personalized learning roadmaps, courses, and project suggestions." },
}

const featureConfigs = [
  { icon: Brain, key: "ats", gradient: "from-violet-500 to-purple-600", bgGlow: "group-hover:bg-violet-500/10 dark:group-hover:bg-violet-500/20", href: "/upload" },
  { icon: Target, key: "builder", gradient: "from-blue-500 to-cyan-600", bgGlow: "group-hover:bg-blue-500/10 dark:group-hover:bg-blue-500/20", href: "/analysis" },
  { icon: Briefcase, key: "cover", gradient: "from-emerald-500 to-teal-600", bgGlow: "group-hover:bg-emerald-500/10 dark:group-hover:bg-emerald-500/20", href: "/upload" },
  { icon: PenTool, key: "interview", gradient: "from-purple-500 to-violet-600", bgGlow: "group-hover:bg-purple-500/10 dark:group-hover:bg-purple-500/20", href: "/cover-letter" },
  { icon: MessageSquare, key: "analytics", gradient: "from-red-500 to-rose-600", bgGlow: "group-hover:bg-red-500/10 dark:group-hover:bg-red-500/20", href: "/interview" },
  { icon: TrendingUp, key: "skillgap", gradient: "from-orange-500 to-amber-600", bgGlow: "group-hover:bg-orange-500/10 dark:group-hover:bg-orange-500/20", href: "/skill-gap" },
]

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.08 },
  },
} as const

const cardVariants = {
  hidden: { opacity: 0, y: 32 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { type: "spring" as const, stiffness: 120, damping: 20 },
  },
} as const

export default function Features() {
  const ref = useRef(null)
  const isInView = useInView(ref, { once: true, margin: "-80px" })

  return (
    <section id="features" className="relative overflow-hidden py-24 sm:py-32">
      <div className="absolute inset-0 -z-10 bg-gradient-to-b from-white via-gray-50/50 to-white dark:from-gray-950 dark:via-gray-900/50 dark:to-gray-950" />

      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="mx-auto max-w-[1200px] text-center"
        >
          <span className="inline-block rounded-full border border-violet-200/80 bg-violet-50 px-4 py-1.5 text-sm font-medium text-violet-700 dark:border-violet-500/30 dark:bg-violet-500/10 dark:text-violet-300">
            Features
          </span>
          <h2 className="mt-5 text-center text-[56px] font-bold leading-[1.1] tracking-tight text-gray-900 dark:text-white">
            Everything you need to{" "}
            <span className="bg-gradient-to-r from-violet-600 via-purple-600 to-blue-600 bg-clip-text text-transparent dark:from-violet-400 dark:via-purple-400 dark:to-blue-400">
              land your dream job
            </span>
          </h2>
          <p className="mx-auto mt-5 max-w-[700px] text-center text-[20px] font-normal leading-[1.6] text-gray-500 dark:text-gray-400">
            Our AI-powered platform provides comprehensive tools to optimize your
            <br className="hidden sm:block" />
            resume, beat ATS systems, and prepare for interviews.
          </p>
        </motion.div>

        <motion.div
          ref={ref}
          variants={containerVariants}
          initial="hidden"
          animate={isInView ? "visible" : "hidden"}
          className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
        >
          {featureConfigs.map((feature) => (
            <Link key={feature.key} href={feature.href}>
              <motion.div
                variants={cardVariants}
                className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-gray-200/80 bg-white p-7 transition-all duration-300 hover:border-transparent hover:shadow-2xl hover:shadow-gray-200/50 dark:border-white/10 dark:bg-white/[0.03] dark:hover:border-transparent dark:hover:shadow-2xl dark:hover:shadow-violet-500/5"
              >
                <div
                  className={`absolute inset-0 -z-10 ${feature.bgGlow} transition-colors duration-300`}
                />
                <div
                  className={`absolute -right-8 -top-8 h-32 w-32 rounded-full bg-gradient-to-br ${feature.gradient} opacity-0 blur-3xl transition-opacity duration-500 group-hover:opacity-20`}
                />

                <div
                  className={`mb-5 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br ${feature.gradient} shadow-lg`}
                >
                  <feature.icon className="h-5 w-5 text-white" />
                </div>

                <h3 className="mb-2 text-base font-bold text-gray-900 dark:text-white">
                  {featureData[feature.key].title}
                </h3>
                <p className="mb-5 flex-1 text-sm leading-relaxed text-gray-600 dark:text-gray-400">
                  {featureData[feature.key].desc}
                </p>

                <span className="inline-flex items-center gap-1 text-sm font-medium text-violet-600 transition-colors group-hover:text-violet-700 dark:text-violet-400 dark:group-hover:text-violet-300">
                  {"Learn more →"}
                </span>

                <div
                  className={`absolute bottom-0 left-0 h-0.5 w-0 bg-gradient-to-r ${feature.gradient} transition-all duration-500 group-hover:w-full`}
                />
              </motion.div>
            </Link>
          ))}
        </motion.div>
      </div>
    </section>
  )
}
