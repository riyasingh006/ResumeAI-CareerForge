"use client"

import { useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { motion, AnimatePresence } from "framer-motion"
import {
  LayoutDashboard,
  Upload,
  FileText,
  PenTool,
  MessageSquare,
  Target,
  ChevronsLeft,
  ChevronsRight,
  BarChart3,
  BookOpen,
  HelpCircle,
  Settings,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { useAppStore } from "@/store"
import { SIDEBAR_COLORS } from "@/lib/constants"

const sidebarItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/upload", label: "Upload Resume", icon: Upload },
  { href: "/builder", label: "Resume Builder", icon: FileText },
  { href: "/cover-letter", label: "Cover Letter", icon: PenTool },
  { href: "/interview", label: "Interview Prep", icon: MessageSquare },
  { href: "/skill-gap", label: "Skill Gap", icon: Target },
  { href: "/analytics", label: "Analytics", icon: BarChart3 },
  { href: "/resources", label: "Resources", icon: BookOpen },
]

const bottomItems = [
  { href: "/settings", label: "Settings", icon: Settings },
  { href: "/help", label: "Help & Support", icon: HelpCircle },
]

export default function Sidebar() {
  const pathname = usePathname()
  const [collapsed, setCollapsed] = useState(false)
  const { user } = useAppStore()

  return (
    <motion.aside
      initial={false}
      animate={{ width: collapsed ? 72 : 256 }}
      transition={{ type: "spring", stiffness: 300, damping: 30 }}
      className="sticky top-16 z-40 hidden h-[calc(100vh-4rem)] border-r border-gray-200 bg-white/50 backdrop-blur-xl dark:border-white/10 dark:bg-black/50 lg:block"
    >
      <div className="flex h-full flex-col justify-between">
        <div className="flex-1 overflow-y-auto px-3 py-4">
          <div className="space-y-1">
            {sidebarItems.map((item) => {
              const isActive = pathname === item.href
              const colors = SIDEBAR_COLORS[item.href] || SIDEBAR_COLORS["/dashboard"]
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "group relative flex items-center gap-3 rounded-xl border-l-2 border-transparent px-3 py-2.5 text-sm font-medium transition-all duration-200",
                    isActive
                      ? cn(colors.active, colors.text, "border-l-current")
                      : cn("text-gray-700 dark:text-gray-400", colors.hover)
                  )}
                >
                  <item.icon
                    className={cn(
                      "h-5 w-5 shrink-0 transition-colors",
                      isActive
                        ? colors.text
                        : "text-gray-400 group-hover:text-gray-600 dark:group-hover:text-gray-300"
                    )}
                  />
                  <AnimatePresence>
                    {!collapsed && (
                      <motion.span
                        initial={{ opacity: 0, width: 0 }}
                        animate={{ opacity: 1, width: "auto" }}
                        exit={{ opacity: 0, width: 0 }}
                        transition={{ duration: 0.15 }}
                        className="overflow-hidden whitespace-nowrap"
                      >
                        {item.label}
                      </motion.span>
                    )}
                  </AnimatePresence>
                </Link>
              )
            })}
          </div>
        </div>

        <div className="border-t border-gray-200 p-3 dark:border-white/10">
          <div className="space-y-1">
            {bottomItems.map((item) => {
              const isActive = pathname === item.href
              const colors = SIDEBAR_COLORS[item.href] || {
                active: "bg-gray-500/10 dark:bg-gray-500/20",
                hover: "hover:bg-gray-500/5 dark:hover:bg-gray-500/10",
                text: item.href === "/help" ? "text-indigo-500" : "text-gray-500",
                border: "border-gray-500",
              }
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "group relative flex items-center gap-3 rounded-xl border-l-2 border-transparent px-3 py-2.5 text-sm font-medium transition-all duration-200",
                    isActive
                      ? cn(colors.active, colors.text, "border-l-current")
                      : cn(
                          item.href === "/help" ? "text-indigo-500" : "text-gray-500",
                          colors.hover
                        )
                  )}
                >
                  <item.icon
                    className={cn(
                      "h-5 w-5 shrink-0 transition-colors",
                      isActive
                        ? colors.text
                        : item.href === "/help"
                          ? "text-indigo-500"
                          : "text-gray-400 group-hover:text-gray-500"
                    )}
                  />
                  <AnimatePresence>
                    {!collapsed && (
                      <motion.span
                        initial={{ opacity: 0, width: 0 }}
                        animate={{ opacity: 1, width: "auto" }}
                        exit={{ opacity: 0, width: 0 }}
                        transition={{ duration: 0.15 }}
                        className="overflow-hidden whitespace-nowrap"
                      >
                        {item.label}
                      </motion.span>
                    )}
                  </AnimatePresence>
                </Link>
              )
            })}
          </div>

          <div className="mt-3 flex items-center gap-3 rounded-xl bg-gray-100 p-3 dark:bg-white/5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-violet-600 to-indigo-600 text-sm font-bold text-white">
              {user?.name
                ? user.name
                    .split(" ")
                    .map((n) => n[0])
                    .join("")
                    .toUpperCase()
                    .slice(0, 2)
                : "A"}
            </div>
            <AnimatePresence>
              {!collapsed && (
                <motion.div
                  initial={{ opacity: 0, width: 0 }}
                  animate={{ opacity: 1, width: "auto" }}
                  exit={{ opacity: 0, width: 0 }}
                  className="overflow-hidden"
                >
                  <p className="truncate text-sm font-semibold text-gray-900 dark:text-white">
                    {user?.name || "Guest"}
                  </p>
                  <span
                    className={cn(
                      "inline-block rounded-full px-2 py-0.5 text-[10px] font-semibold",
                      user?.plan === "pro"
                        ? "bg-violet-100 text-violet-700 dark:bg-violet-500/20 dark:text-violet-300"
                        : user?.plan === "enterprise"
                          ? "bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300"
                          : "bg-gray-100 text-gray-600 dark:bg-gray-500/20 dark:text-gray-400"
                    )}
                  >
                    {user?.plan?.charAt(0).toUpperCase()}
                    {user?.plan?.slice(1) || "Free"} Plan
                  </span>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        <button
          onClick={() => setCollapsed(!collapsed)}
          className="absolute -right-3 top-20 flex h-6 w-6 items-center justify-center rounded-full border border-gray-200 bg-white text-gray-600 shadow-md transition-colors hover:bg-gray-50 dark:border-white/10 dark:bg-gray-900 dark:text-gray-400 dark:hover:bg-white/10"
        >
          {collapsed ? (
            <ChevronsRight className="h-3.5 w-3.5" />
          ) : (
            <ChevronsLeft className="h-3.5 w-3.5" />
          )}
        </button>
      </div>
    </motion.aside>
  )
}
