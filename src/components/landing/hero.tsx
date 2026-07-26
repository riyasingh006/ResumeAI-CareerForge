"use client"

import { useEffect, useState, useMemo } from "react"
import Link from "next/link"
import { motion } from "framer-motion"
import { ArrowRight, Play, FileText, Target, Building2, Sparkles } from "lucide-react"

const typingWords = [
  "Optimize Your Resume",
  "Beat the ATS Bots",
  "Land Your Dream Job",
  "Get Hired Faster",
]

function useTypingEffect(
  words: string[],
  typingSpeed = 80,
  deletingSpeed = 40,
  pauseTime = 2000
) {
  const [text, setText] = useState("")
  const [wordIndex, setWordIndex] = useState(0)
  const [isDeleting, setIsDeleting] = useState(false)

  useEffect(() => {
    const currentWord = words[wordIndex]
    const timeout = setTimeout(
      () => {
        if (!isDeleting) {
          setText(currentWord.slice(0, text.length + 1))
          if (text.length === currentWord.length) {
            setTimeout(() => setIsDeleting(true), pauseTime)
          }
        } else {
          setText(currentWord.slice(0, text.length - 1))
          if (text.length === 0) {
            setIsDeleting(false)
            setWordIndex((prev) => (prev + 1) % words.length)
          }
        }
      },
      isDeleting ? deletingSpeed : typingSpeed
    )
    return () => clearTimeout(timeout)
  }, [text, isDeleting, wordIndex, words, typingSpeed, deletingSpeed, pauseTime])

  return text
}

const leftCards = [
  {
    icon: FileText,
    label: "Resumes Analyzed",
    value: "10,000+",
    gradient: "from-violet-500 to-purple-600",
    delay: 0,
  },
  {
    icon: Building2,
    label: "Companies Trust Us",
    value: "500+",
    gradient: "from-amber-500 to-orange-600",
    delay: 0.3,
  },
]

const rightCards = [
  {
    icon: Target,
    label: "Accuracy Rate",
    value: "95%",
    gradient: "from-emerald-500 to-teal-600",
    delay: 0.15,
  },
  {
    icon: Sparkles,
    label: "AI Powered",
    value: "GPT-4",
    gradient: "from-blue-500 to-cyan-600",
    delay: 0.45,
  },
]

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.12, delayChildren: 0.2 },
  },
} as const

const itemVariants = {
  hidden: { opacity: 0, y: 24 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { type: "spring" as const, stiffness: 120, damping: 20 },
  },
} as const

function StatCard({
  card,
  index,
}: {
  card: (typeof leftCards)[number]
  index: number
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{
        delay: 0.9 + card.delay,
        type: "spring",
        stiffness: 120,
        damping: 18,
      }}
    >
      <motion.div
        animate={{ y: [0, -6, 0] }}
        transition={{
          duration: 3.5 + index * 0.3,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        className="glass-card"
      >
        <div className="flex items-center gap-3 px-4 py-3">
          <div
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${card.gradient} shadow-lg`}
          >
            <card.icon className="h-5 w-5 text-white" />
          </div>
          <div className="min-w-0">
            <p className="text-base font-bold text-gray-900 dark:text-white">
              {card.value}
            </p>
            <p className="truncate text-xs text-gray-500 dark:text-gray-400">
              {card.label}
            </p>
          </div>
        </div>
      </motion.div>
    </motion.div>
  )
}

export default function Hero() {
  const typedText = useTypingEffect(typingWords)

  const particles = useMemo(
    () =>
      Array.from({ length: 24 }, (_, i) => ({
        id: i,
        x: (i * 137.5) % 100,
        y: (i * 73.7) % 100,
        size: 1 + (i % 3),
        duration: 5 + (i % 4),
        delay: (i * 0.7) % 5,
      })),
    []
  )

  return (
    <section className="relative min-h-screen overflow-hidden bg-[length:64px_64px] bg-[linear-gradient(to_right,rgba(124,58,237,0.03)_1px,transparent_1px),linear-gradient(to_bottom,rgba(124,58,237,0.03)_1px,transparent_1px)] dark:bg-[linear-gradient(to_right,rgba(139,92,246,0.04)_1px,transparent_1px),linear-gradient(to_bottom,rgba(139,92,246,0.04)_1px,transparent_1px)]">
      {/* Background gradients */}
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute left-1/2 top-0 h-[600px] w-[900px] -translate-x-1/2 -translate-y-1/4 rounded-full bg-violet-500/[0.07] blur-[120px]" />
        <div className="absolute bottom-0 left-0 h-[400px] w-[600px] -translate-x-1/4 translate-y-1/4 rounded-full bg-indigo-500/[0.05] blur-[100px]" />
        <div className="absolute bottom-0 right-0 h-[400px] w-[600px] translate-x-1/4 translate-y-1/4 rounded-full bg-purple-500/[0.05] blur-[100px]" />
      </div>

      {/* Floating particles */}
      <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        {particles.map((p) => (
          <motion.div
            key={p.id}
            className="absolute rounded-full bg-violet-500/20 dark:bg-violet-400/25"
            style={{ left: `${p.x}%`, top: `${p.y}%`, width: p.size, height: p.size }}
            initial={{ opacity: 0 }}
            animate={{ y: [0, -120 - (p.id % 3) * 40], opacity: [0, 0.7, 0] }}
            transition={{ duration: p.duration, repeat: Infinity, delay: p.delay, ease: "easeOut" }}
          />
        ))}
      </div>

      {/* 12-column grid layout */}
      <div className="mx-auto grid min-h-screen max-w-7xl grid-cols-12 items-center gap-8 px-6 lg:px-8">

        {/* Left floating cards — col 1-3 */}
        <div className="hidden xl:col-span-3 xl:flex xl:flex-col xl:items-end xl:gap-8 xl:justify-self-end">
          {leftCards.map((card, i) => (
            <StatCard key={card.label} card={card} index={i} />
          ))}
        </div>

        {/* Center hero content — col 4-9 */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="col-span-12 flex flex-col items-center text-center xl:col-span-6"
        >
          {/* Badge — 32px ↓ heading */}
          <motion.div variants={itemVariants}>
            <span className="inline-flex items-center gap-2 rounded-full border border-violet-200/80 bg-violet-50 px-4 py-1.5 text-sm font-medium text-violet-700 backdrop-blur-sm dark:border-violet-500/30 dark:bg-violet-500/10 dark:text-violet-300">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-violet-400 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-violet-500" />
              </span>
              Powered by Advanced AI Models
            </span>
          </motion.div>

          {/* Heading — 24px ↓ typing */}
          <motion.h1
            variants={itemVariants}
            className="mt-8 text-[32px] font-bold leading-[1.15] tracking-tight sm:text-[48px] lg:text-[68px]"
          >
            <span className="text-gray-900 dark:text-white">AI-Powered</span>
            <br />
            <span className="bg-gradient-to-r from-violet-600 via-indigo-600 to-purple-600 bg-clip-text text-transparent dark:from-violet-400 dark:via-indigo-400 dark:to-purple-400">
              Resume Analysis
            </span>
          </motion.h1>

          {/* Typing text — 24px ↓ description */}
          <motion.div
            variants={itemVariants}
            className="mt-6 text-[20px] font-semibold text-violet-600 dark:text-violet-400 sm:text-[24px]"
          >
            {typedText}
            <span className="ml-0.5 inline-block h-6 w-0.5 animate-pulse bg-violet-600 dark:bg-violet-400" />
          </motion.div>

          {/* Description — 32px ↓ buttons */}
          <motion.p
            variants={itemVariants}
            className="mx-auto mt-8 max-w-[640px] text-[16px] leading-relaxed text-gray-600 dark:text-gray-400 sm:text-[18px]"
          >
            Get instant, intelligent feedback on your resume. Our AI analyzes
            content, formatting, and ATS compatibility to help you land your
            dream job.
          </motion.p>

          {/* Buttons — 40px ↓ trust */}
          <motion.div
            variants={itemVariants}
            className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row"
          >
            <Link href="/upload">
              <motion.button
                whileHover={{ scale: 1.03, y: -2 }}
                whileTap={{ scale: 0.98 }}
                className="group relative flex items-center gap-2.5 overflow-hidden rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-8 py-3.5 text-[15px] font-semibold text-white shadow-lg shadow-violet-500/25 transition-shadow hover:shadow-xl hover:shadow-violet-500/30"
              >
                <span className="absolute inset-0 bg-gradient-to-r from-violet-500 to-indigo-500 opacity-0 transition-opacity group-hover:opacity-100" />
                <FileText className="relative h-[18px] w-[18px]" />
                <span className="relative">Analyze My Resume</span>
                <ArrowRight className="relative h-[18px] w-[18px] transition-transform group-hover:translate-x-0.5" />
              </motion.button>
            </Link>
            <Link href="#features">
              <motion.button
                whileHover={{ scale: 1.03, y: -2 }}
                whileTap={{ scale: 0.98 }}
                className="flex items-center gap-2.5 rounded-xl border border-gray-200 bg-white/80 px-8 py-3.5 text-[15px] font-semibold text-gray-700 backdrop-blur-sm transition-all hover:border-violet-300 hover:bg-white dark:border-white/20 dark:bg-white/5 dark:text-gray-300 dark:hover:border-violet-500/50 dark:hover:bg-white/10"
              >
                <Play className="h-[18px] w-[18px]" />
                See How It Works
              </motion.button>
            </Link>
          </motion.div>

          {/* Trust bar — 32px ↓ end */}
          <motion.div
            variants={itemVariants}
            className="mt-8 flex flex-wrap items-center justify-center gap-x-8 gap-y-3 text-[14px] text-gray-500 dark:text-gray-400"
          >
            {["No credit card required", "Free forever plan", "25,000+ users"].map((item) => (
              <span key={item} className="flex items-center gap-1.5">
                <svg className="h-4 w-4 shrink-0 text-emerald-500" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
                {item}
              </span>
            ))}
          </motion.div>
        </motion.div>

        {/* Right floating cards — col 10-12 */}
        <div className="hidden xl:col-span-3 xl:flex xl:flex-col xl:items-start xl:gap-8 xl:justify-self-start">
          {rightCards.map((card, i) => (
            <StatCard key={card.label} card={card} index={i} />
          ))}
        </div>

      </div>

      {/* Bottom gradient line */}
      <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-violet-500/20 to-transparent" />
    </section>
  )
}
