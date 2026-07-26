"use client"

import Link from "next/link"
import { motion } from "framer-motion"
import { Upload, Sparkles, FileSignature, Mail } from "lucide-react"

const actions = [
  {
    title: "Upload Resume",
    description: "Upload and parse your resume instantly",
    icon: Upload,
    href: "/upload",
    gradient: "from-blue-500 to-cyan-400",
    shadowColor: "shadow-blue-500/25",
  },
  {
    title: "Analyze Resume",
    description: "Get AI-powered ATS score & feedback",
    icon: Sparkles,
    href: "/analyze",
    gradient: "from-violet-500 to-purple-500",
    shadowColor: "shadow-violet-500/25",
  },
  {
    title: "Build Resume",
    description: "Create a professional resume from scratch",
    icon: FileSignature,
    href: "/builder",
    gradient: "from-emerald-500 to-teal-400",
    shadowColor: "shadow-emerald-500/25",
  },
  {
    title: "Cover Letter",
    description: "Generate a tailored cover letter",
    icon: Mail,
    href: "/cover-letter",
    gradient: "from-orange-500 to-amber-400",
    shadowColor: "shadow-orange-500/25",
  },
]

export default function QuickActions() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.4 }}
      className="rounded-2xl border border-white/20 bg-white/10 p-6 backdrop-blur-md dark:border-white/10 dark:bg-white/5"
    >
      <h3 className="mb-1 text-lg font-semibold">Quick Actions</h3>
      <p className="mb-5 text-sm text-muted-foreground">
        Jump right into a task
      </p>

      <div className="grid grid-cols-2 gap-3">
        {actions.map((action, i) => (
          <motion.div
            key={action.title}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.35, delay: 0.5 + i * 0.08 }}
          >
            <Link href={action.href} className="block group">
              <div className="relative flex flex-col items-center gap-3 rounded-xl border border-white/10 bg-white/5 p-5 text-center transition-all duration-300 hover:border-white/20 hover:bg-white/10 hover:shadow-lg dark:border-white/5 dark:hover:border-white/15">
                <div
                  className={`flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br ${action.gradient} shadow-lg ${action.shadowColor} transition-transform duration-300 group-hover:scale-110`}
                >
                  <action.icon className="h-6 w-6 text-white" />
                </div>
                <div>
                  <p className="text-sm font-semibold">{action.title}</p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {action.description}
                  </p>
                </div>
              </div>
            </Link>
          </motion.div>
        ))}
      </div>
    </motion.div>
  )
}
