"use client"

import { motion } from "framer-motion"
import { cn } from "@/lib/utils"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import type { ScoreCategory } from "@/types"

interface CategoryScoresProps {
  categories: ScoreCategory[]
}

function getBarColor(score: number): string {
  if (score >= 90) return "bg-emerald-500"
  if (score >= 75) return "bg-blue-500"
  if (score >= 60) return "bg-yellow-500"
  if (score >= 40) return "bg-orange-500"
  return "bg-red-500"
}

function getTextColor(score: number): string {
  if (score >= 90) return "text-emerald-600 dark:text-emerald-400"
  if (score >= 75) return "text-blue-600 dark:text-blue-400"
  if (score >= 60) return "text-yellow-600 dark:text-yellow-400"
  if (score >= 40) return "text-orange-600 dark:text-orange-400"
  return "text-red-600 dark:text-red-400"
}

export function CategoryScores({ categories }: CategoryScoresProps) {

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold">{"Score Breakdown"}</h3>
      <div className="grid gap-3">
        {categories.map((category, index) => (
          <TooltipProvider key={category.name} delayDuration={200}>
            <Tooltip>
              <TooltipTrigger asChild>
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.3, delay: index * 0.05 }}
                  className="group flex items-center gap-4 rounded-lg border bg-card p-3 shadow-sm transition-all hover:shadow-md"
                >
                  <div className="min-w-[140px] flex-1">
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-sm font-medium truncate">
                        {category.name}
                      </span>
                      <span
                        className={cn(
                          "text-sm font-bold tabular-nums",
                          getTextColor(category.score)
                        )}
                      >
                        {category.score}
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                      <motion.div
                        className={cn("h-full rounded-full", getBarColor(category.score))}
                        initial={{ width: 0 }}
                        animate={{ width: `${category.score}%` }}
                        transition={{
                          duration: 0.8,
                          delay: 0.3 + index * 0.05,
                          ease: "easeOut",
                        }}
                      />
                    </div>
                  </div>
                  <div className="hidden sm:block text-[10px] text-muted-foreground w-8 text-right tabular-nums">
                    {category.weight}%
                  </div>
                </motion.div>
              </TooltipTrigger>
              <TooltipContent side="left" className="max-w-[250px]">
                <p className="text-sm">{category.feedback}</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        ))}
      </div>
    </div>
  )
}
