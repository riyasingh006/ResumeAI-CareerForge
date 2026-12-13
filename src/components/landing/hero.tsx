"use client"

import { useEffect, useState, useMemo } from "react"
import Link from "next/link"
import { motion, useReducedMotion } from "framer-motion"
import { ArrowRight, Play, FileText, Target, Building2, Sparkles, Check } from "lucide-react"

const typingWords = [
  "Beat the ATS Bot",
  "Improve Your Resume",
  "Land More Interviews",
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

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1, delayChildren: 0.15 },
  },
} as const

const itemVariants = {
  hidden: { opacity: 0, y: 28 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { type: "spring" as const, stiffness: 100, damping: 18 },
  },
} as const

type FloatingCardData = {
  icon: React.ComponentType<{ className?: string }>
  value: string
  label: string
  gradient: string
  position: "tl" | "bl" | "tr" | "br"
  delay: number
  yOffset: number
}

function FloatingCard({
  card,
  className,
}: {
  card: FloatingCardData
  className?: string
}) {
  const shouldReduceMotion = useReducedMotion()
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.85 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{
        delay: 0.9 + card.delay,
        type: "spring",
        stiffness: 100,
        damping: 16,
      }}
      className={className}
    >
      <motion.div
        animate={shouldReduceMotion ? undefined : { y: [0, card.yOffset, 0] }}
        transition={
          shouldReduceMotion
            ? undefined
            : {
                duration: 4 + card.delay,
                repeat: Infinity,
          ease: "easeInOut",
        }}
        className="group relative overflow-hidden rounded-2xl border border-gray-200 bg-white/80 p-4 shadow-2xl backdrop-blur-xl transition-all duration-500 hover:border-violet-300 hover:shadow-violet-500/10 dark:border-white/[0.08] dark:bg-white/[0.04] dark:hover:border-violet-500/20"
      >
        <div className="absolute inset-0 bg-gradient-to-br from-gray-100/50 to-transparent dark:from-white/[0.03] dark:to-transparent" />
        <div className="relative flex items-center gap-3">
          <div
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${card.gradient} shadow-lg`}
          >
            <card.icon className="h-5 w-5 text-white" />
          </div>
          <div className="min-w-0">
            <p className="text-lg font-bold text-gray-900 dark:text-white">
              {card.value}
            </p>
            <p className="truncate text-xs font-medium text-gray-500 dark:text-gray-400">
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
  const shouldReduceMotion = useReducedMotion()

  const floatingCards = useMemo<FloatingCardData[]>(
    () => [
      {
        icon: FileText,
        value: "10,000+",
        label: "Resumes Analyzed",
        gradient: "from-violet-500 to-purple-600",
        position: "tl",
        delay: 0,
        yOffset: -8,
      },
      {
        icon: Building2,
        value: "500+",
        label: "Companies Trust Us",
        gradient: "from-amber-500 to-orange-600",
        position: "bl",
        delay: 0.25,
        yOffset: -10,
      },
      {
        icon: Target,
        value: "95%",
        label: "Accuracy Rate",
        gradient: "from-emerald-500 to-teal-600",
        position: "tr",
        delay: 0.15,
        yOffset: -7,
      },
      {
        icon: Sparkles,
        value: "GPT-4",
        label: "AI Powered",
        gradient: "from-blue-500 to-cyan-600",
        position: "br",
        delay: 0.4,
        yOffset: -9,
      },
    ],
    []
  )

  const particles = useMemo(
    () =>
      Array.from({ length: 30 }, (_, i) => ({
        id: i,
        x: (i * 137.5) % 100,
        y: (i * 73.7) % 100,
        size: 1 + (i % 4),
        duration: 6 + (i % 5),
        delay: (i * 0.6) % 6,
      })),
    []
  )

  return (
    <section id="home" className="relative min-h-[100dvh] overflow-hidden bg-white dark:bg-gray-950">
      {/* ── Background ── */}
      {/* Grid pattern */}
      <div
        className="pointer-events-none absolute inset-0 -z-10 opacity-[0.03] dark:opacity-[0.035]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(139,92,246,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(139,92,246,0.5) 1px, transparent 1px)",
          backgroundSize: "72px 72px",
        }}
      />
      {/* Purple radial glow */}
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute left-1/2 top-[15%] h-[700px] w-[900px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-violet-600/[0.06] blur-[140px] dark:bg-violet-600/[0.12]" />
        <div className="absolute bottom-[5%] left-[15%] h-[400px] w-[500px] rounded-full bg-indigo-600/[0.04] blur-[120px] dark:bg-indigo-600/[0.07]" />
        <div className="absolute bottom-[10%] right-[10%] h-[350px] w-[450px] rounded-full bg-purple-600/[0.04] blur-[110px] dark:bg-purple-600/[0.06]" />
      </div>
      {/* Floating particles */}
      <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        {!shouldReduceMotion &&
          particles.map((p) => (
          <motion.div
            key={p.id}
            className="absolute rounded-full bg-violet-400/15 dark:bg-violet-400/20"
            style={{
              left: `${p.x}%`,
              top: `${p.y}%`,
              width: p.size,
              height: p.size,
            }}
            initial={{ opacity: 0 }}
            animate={{ y: [0, -160 - (p.id % 4) * 30], opacity: [0, 0.6, 0] }}
            transition={{
              duration: p.duration,
              repeat: Infinity,
              delay: p.delay,
              ease: "easeOut",
            }}
          />
        ))}
      </div>

      {/* ── Main layout ── */}
      <div className="relative mx-auto flex min-h-[100dvh] max-w-7xl items-center justify-center px-6 lg:px-8">

        {/* Floating cards — desktop only */}
        {/* Top-left */}
        <FloatingCard
          card={floatingCards[0]}
          className="pointer-events-auto absolute left-[8%] top-[18%] hidden w-[210px] xl:block"
        />
        {/* Bottom-left */}
        <FloatingCard
          card={floatingCards[1]}
          className="pointer-events-auto absolute left-[8%] bottom-[37%] hidden w-[220px] xl:block"
        />
        {/* Top-right */}
        <FloatingCard
          card={floatingCards[2]}
          className="pointer-events-auto absolute right-[8%] top-[20%] hidden w-[200px] xl:block"
        />
        {/* Bottom-right */}
        <FloatingCard
          card={floatingCards[3]}
          className="pointer-events-auto absolute right-[8%] bottom-[35%] hidden w-[210px] xl:block"
        />

        {/* ── Center content ── */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="relative z-10 flex max-w-3xl flex-col items-center text-center"
        >
          {/* Top badge */}
          <motion.div variants={itemVariants}>
            <span className="relative inline-flex items-center gap-2 overflow-hidden rounded-full border border-violet-300 bg-violet-50 px-5 py-2 text-sm font-medium text-violet-700 backdrop-blur-md dark:border-violet-500/30 dark:bg-violet-500/[0.08] dark:text-violet-300">
              <span className="absolute inset-0 bg-gradient-to-r from-violet-500/10 via-purple-500/10 to-violet-500/10" />
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-violet-400 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-violet-500" />
              </span>
              <Sparkles className="relative h-3.5 w-3.5" />
              Powered by Advanced AI Models
            </span>
          </motion.div>

          {/* Main heading */}
          <motion.h1
            variants={itemVariants}
            className="mt-8 text-5xl font-bold leading-[1.08] tracking-tight text-gray-900 dark:text-white sm:text-6xl lg:text-[80px]"
          >
            AI-Powered
            <br />
            <span className="bg-gradient-to-r from-violet-600 via-purple-600 to-blue-600 bg-clip-text text-transparent dark:from-violet-400 dark:via-purple-400 dark:to-blue-400">
              Resume Analysis
            </span>
          </motion.h1>

          {/* Typing animation */}
          <motion.div
            variants={itemVariants}
            className="mt-6 h-8 text-lg font-medium text-violet-600 dark:text-violet-400 sm:h-10 sm:text-xl"
          >
            {typedText}
            <span className="ml-0.5 inline-block h-5 w-0.5 animate-pulse bg-violet-600 dark:bg-violet-400 sm:h-6" />
          </motion.div>

          {/* Description */}
          <motion.p
            variants={itemVariants}
            className="mx-auto mt-4 max-w-[580px] text-[15px] leading-relaxed text-gray-600 dark:text-gray-400 sm:text-[17px]"
          >
            Get instant, intelligent feedback on your resume using advanced AI.
            Analyze ATS compatibility, identify missing skills, improve formatting,
            and increase your chances of landing interviews.
          </motion.p>

          {/* Buttons */}
          <motion.div
            variants={itemVariants}
            className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row"
          >
            {/* Primary CTA */}
            <Link href="/upload">
              <motion.button
                whileHover={{ scale: 1.04, y: -2 }}
                whileTap={{ scale: 0.97 }}
                className="group relative flex items-center gap-2.5 overflow-hidden rounded-2xl bg-gradient-to-r from-violet-600 via-purple-600 to-blue-600 px-9 py-4 text-[15px] font-semibold text-white shadow-[0_0_40px_-8px_rgba(139,92,246,0.5)] transition-shadow hover:shadow-[0_0_60px_-4px_rgba(139,92,246,0.6)]"
              >
                <span className="absolute inset-0 bg-gradient-to-r from-violet-500 via-purple-500 to-blue-500 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                <FileText className="relative h-[18px] w-[18px]" />
                <span className="relative">Analyze My Resume</span>
                <ArrowRight className="relative h-[18px] w-[18px] transition-transform duration-300 group-hover:translate-x-1" />
              </motion.button>
            </Link>

            {/* Secondary CTA */}
            <Link href="#features">
              <motion.button
                whileHover={{ scale: 1.04, y: -2 }}
                whileTap={{ scale: 0.97 }}
                className="flex items-center gap-2.5 rounded-2xl border border-gray-300 bg-white px-8 py-4 text-[15px] font-semibold text-gray-700 backdrop-blur-md transition-all duration-300 hover:border-violet-400 hover:bg-gray-50 hover:text-gray-900 dark:border-white/10 dark:bg-white/[0.05] dark:text-gray-300 dark:hover:border-violet-500/40 dark:hover:bg-white/[0.08] dark:hover:text-white"
              >
                <Play className="h-[18px] w-[18px]" />
                See How It Works
              </motion.button>
            </Link>
          </motion.div>

          {/* Trust bar */}
          <motion.div
            variants={itemVariants}
            className="mt-10 flex flex-wrap items-center justify-center gap-x-7 gap-y-3"
          >
            {["No credit card required", "Free forever plan", "25,000+ users"].map(
              (item) => (
                <span
                  key={item}
                  className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400"
                >
                  <Check className="h-4 w-4 shrink-0 text-emerald-500 dark:text-emerald-400" />
                  {item}
                </span>
              )
            )}
          </motion.div>
        </motion.div>
      </div>

      {/* Bottom gradient line */}
      <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-violet-500/20 to-transparent dark:via-violet-500/30" />
    </section>
  )
}
