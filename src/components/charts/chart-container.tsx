"use client"

import { ReactNode } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { cn } from "@/lib/utils"

interface ChartContainerProps {
  title: string
  subtitle?: string
  children: ReactNode
  className?: string
}

export default function ChartContainer({
  title,
  subtitle,
  children,
  className,
}: ChartContainerProps) {
  return (
    <Card
      glass
      className={cn(
        "relative overflow-hidden border-white/20 bg-gradient-to-br from-white/5 to-white/[0.02] backdrop-blur-xl transition-all duration-300 hover:shadow-lg hover:shadow-black/5",
        className
      )}
    >
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-purple-500/5 via-transparent to-blue-500/5" />
      <CardHeader className="relative z-10 pb-2">
        <CardTitle className="text-lg font-semibold tracking-tight">
          {title}
        </CardTitle>
        {subtitle && (
          <p className="text-sm text-muted-foreground">{subtitle}</p>
        )}
      </CardHeader>
      <CardContent className="relative z-10 pt-0">{children}</CardContent>
    </Card>
  )
}
