"use client"

import { useEffect, useState, useRef } from "react"
import { motion } from "framer-motion"
import type { LucideIcon } from "lucide-react"
import { cn } from "@/lib/utils"

interface StatsCardProps {
  icon: LucideIcon
  title: string
  value: number
  suffix?: string
  trend: "up" | "down"
  trendValue: string
  color?: string
  delay?: number
}

function useCountUp(end: number, duration = 1200) {
  const [count, setCount] = useState(0)
  const frameRef = useRef<number>(0)

  useEffect(() => {
    let startTime: number | null = null
    const step = (timestamp: number) => {
      if (!startTime) startTime = timestamp
      const progress = Math.min((timestamp - startTime) / duration, 1)
      setCount(Math.floor(progress * end))
      if (progress < 1) {
        frameRef.current = requestAnimationFrame(step)
      }
    }
    frameRef.current = requestAnimationFrame(step)
    return () => cancelAnimationFrame(frameRef.current)
  }, [end, duration])

  return count
}

export default function StatsCard({
  icon: Icon,
  title,
  value,
  suffix = "",
  trend,
  trendValue,
  color = "from-violet-500 to-purple-600",
  delay = 0,
}: StatsCardProps) {
  const animatedValue = useCountUp(value)

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay, ease: [0.25, 0.46, 0.45, 0.94] }}
      className="group relative overflow-hidden rounded-2xl border border-white/20 bg-white/10 p-6 backdrop-blur-md transition-all duration-300 hover:border-white/30 hover:bg-white/15 hover:shadow-xl hover:shadow-black/5 dark:border-white/10 dark:bg-white/5 dark:hover:border-white/20 dark:hover:bg-white/10"
    >
      <div
        className={cn(
          "absolute inset-0 bg-gradient-to-br opacity-0 transition-opacity duration-300 group-hover:opacity-100",
          color
        )}
        style={{ opacity: 0.05 }}
      />

      <div className="relative flex items-start justify-between">
        <div className="space-y-3">
          <p className="text-sm font-medium text-muted-foreground">{title}</p>
          <div className="flex items-baseline gap-1.5">
            <span className="text-3xl font-bold tracking-tight">
              {animatedValue}
            </span>
            {suffix && (
              <span className="text-lg font-medium text-muted-foreground">
                {suffix}
              </span>
            )}
          </div>
          <div className="flex items-center gap-1.5">
            <span
              className={cn(
                "text-xs font-semibold",
                trend === "up" ? "text-emerald-500" : "text-red-500"
              )}
            >
              {trend === "up" ? "+" : "-"}{trendValue}
            </span>
            <span className="text-xs text-muted-foreground">{"vs last month"}</span>
          </div>
        </div>
        <div
          className={cn(
            "flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br shadow-lg",
            color
          )}
        >
          <Icon className="h-6 w-6 text-white" />
        </div>
      </div>

      <div
        className={cn(
          "absolute -bottom-8 -right-8 h-24 w-24 rounded-full bg-gradient-to-br opacity-10 blur-2xl transition-opacity duration-300 group-hover:opacity-20",
          color
        )}
      />
    </motion.div>
  )
}
