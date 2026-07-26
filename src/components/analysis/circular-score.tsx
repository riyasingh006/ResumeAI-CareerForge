"use client"

import { useEffect, useState } from "react"
import { motion } from "framer-motion"
import { cn } from "@/lib/utils"
import { formatScore } from "@/lib/utils"

interface CircularScoreProps {
  score: number
  label?: string
  size?: number
  strokeWidth?: number
  className?: string
}

function getScoreColor(score: number): string {
  if (score >= 90) return "#10b981"
  if (score >= 75) return "#3b82f6"
  if (score >= 60) return "#eab308"
  if (score >= 40) return "#f97316"
  return "#ef4444"
}

function getScoreGradientId(score: number): string {
  if (score >= 90) return "grad-emerald"
  if (score >= 75) return "grad-blue"
  if (score >= 60) return "grad-yellow"
  if (score >= 40) return "grad-orange"
  return "grad-red"
}

export function CircularScore({
  score,
  label,
  size = 200,
  strokeWidth = 12,
  className,
}: CircularScoreProps) {
  const [mounted, setMounted] = useState(false)
  const radius = (size - strokeWidth) / 2
  const circumference = 2 * Math.PI * radius
  const color = getScoreColor(score)
  const gradientId = getScoreGradientId(score)
  const offset = circumference - (mounted ? (score / 100) * circumference : 0)

  useEffect(() => {
    const timer = setTimeout(() => setMounted(true), 100)
    return () => clearTimeout(timer)
  }, [])

  return (
    <div className={cn("flex flex-col items-center gap-3", className)}>
      <div className="relative" style={{ width: size, height: size }}>
        <svg
          width={size}
          height={size}
          viewBox={`0 0 ${size} ${size}`}
          className="rotate-[-90deg]"
        >
          <defs>
            <linearGradient id={`${gradientId}-start`} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor={color} stopOpacity="1" />
              <stop offset="100%" stopColor={color} stopOpacity="0.6" />
            </linearGradient>
          </defs>
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="currentColor"
            strokeWidth={strokeWidth}
            className="text-muted/50"
          />
          <motion.circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={`url(#${gradientId}-start)`}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: offset }}
            transition={{ duration: 1.5, ease: "easeOut", delay: 0.3 }}
          />
        </svg>

        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <motion.span
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.5 }}
            className="font-bold tracking-tight"
            style={{ fontSize: size * 0.25, color, lineHeight: 1 }}
          >
            {score}
          </motion.span>
          <motion.span
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8 }}
            className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground"
          >
            out of 100
          </motion.span>
        </div>
      </div>

      {label && (
        <motion.div
          initial={{ opacity: 0, y: 5 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1 }}
          className="text-center"
        >
          <p className="text-sm font-semibold">{label}</p>
          <p className="text-xs" style={{ color }}>
            {formatScore(score)}
          </p>
        </motion.div>
      )}
    </div>
  )
}
