"use client"

import { useState } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { motion, AnimatePresence } from "framer-motion"
import { ChevronsLeft, ChevronsRight } from "lucide-react"
import { cn } from "@/lib/utils"
import { useAppStore } from "@/store"
import { signOut } from "@/lib/auth-client"
import { NAVIGATION_ITEMS, LOGOUT_ITEM } from "@/lib/navigation"

const navLabels: Record<string, string> = {
  "nav.Dashboard": "Dashboard",
  "nav.Upload Resume": "Upload Resume",
  "nav.Resume Builder": "Resume Builder",
  "nav.Cover Letter": "Cover Letter",
  "nav.Interview Prep": "Interview Prep",
  "nav.Skill Gap": "Skill Gap",
  "nav.Applications": "Applications",
  "nav.Analytics": "Analytics",
  "nav.Resources": "Resources",
  "nav.Profile": "Profile",
  "nav.Settings": "Settings",
  "nav.Help": "Help",
  "nav.Log Out": "Log Out",
}

export default function Sidebar() {
  const pathname = usePathname()
  const router = useRouter()
  const [collapsed, setCollapsed] = useState(false)
  const { user, logout } = useAppStore()

  const handleLogout = async () => {
    await signOut()
    logout()
    router.push("/")
  }

  return (
    <motion.aside
      initial={false}
      animate={{ width: collapsed ? 72 : 256 }}
      transition={{ type: "spring", stiffness: 300, damping: 30 }}
      className="sticky top-16 z-40 hidden h-[calc(100vh-4rem)] border-r border-gray-200/60 bg-white/80 backdrop-blur-xl dark:border-white/[0.06] dark:bg-[#0a0a0f]/80 lg:block"
    >
      <div className="flex h-full flex-col justify-between">
        <div className="flex-1 overflow-y-auto px-3 py-4">
          <div className="space-y-0.5">
            {NAVIGATION_ITEMS.map((item) => {
              const isActive = pathname === item.href
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200",
                    isActive
                      ? cn(item.activeBg, item.textColor, "shadow-sm")
                      : cn(
                          "text-gray-600 dark:text-gray-400",
                          item.hoverBg,
                          "hover:text-gray-900 dark:hover:text-gray-200"
                        )
                  )}
                >
                  {isActive && (
                    <motion.div
                      layoutId="sidebar-active"
                      className={cn(
                        "absolute inset-0 rounded-xl",
                        item.activeBg
                      )}
                      transition={{
                        type: "spring",
                        stiffness: 350,
                        damping: 30,
                      }}
                    />
                  )}
                  <div
                    className={cn(
                      "relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-all duration-200",
                      isActive
                        ? cn(item.color, "bg-white/80 dark:bg-white/10 shadow-sm")
                        : "bg-gray-100 dark:bg-white/5 group-hover:scale-105"
                    )}
                  >
                    <item.icon
                      className={cn(
                        "h-4 w-4 transition-colors",
                        isActive
                          ? item.color
                          : "text-gray-500 dark:text-gray-400 group-hover:text-gray-700 dark:group-hover:text-gray-200"
                      )}
                    />
                  </div>
                  <AnimatePresence>
                    {!collapsed && (
                      <motion.span
                        initial={{ opacity: 0, width: 0 }}
                        animate={{ opacity: 1, width: "auto" }}
                        exit={{ opacity: 0, width: 0 }}
                        transition={{ duration: 0.15 }}
                        className="relative z-10 overflow-hidden whitespace-nowrap"
                      >
                        {navLabels[item.label] || item.label}
                      </motion.span>
                    )}
                  </AnimatePresence>
                </Link>
              )
            })}
          </div>
        </div>

        <div className="border-t border-gray-200/60 dark:border-white/[0.06]">
          <div className="p-3">
            <button
              onClick={handleLogout}
              className={cn(
                "group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200",
                "text-gray-600 hover:bg-red-50 hover:text-red-600 dark:text-gray-400 dark:hover:bg-red-500/10 dark:hover:text-red-400"
              )}
            >
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gray-100 transition-all duration-200 group-hover:bg-red-100 dark:bg-white/5 group-hover:dark:bg-red-500/15">
                <LOGOUT_ITEM.icon className="h-4 w-4 text-gray-500 transition-colors group-hover:text-red-500 dark:text-gray-400 dark:group-hover:text-red-400" />
              </div>
              <AnimatePresence>
                {!collapsed && (
                  <motion.span
                    initial={{ opacity: 0, width: 0 }}
                    animate={{ opacity: 1, width: "auto" }}
                    exit={{ opacity: 0, width: 0 }}
                    transition={{ duration: 0.15 }}
                    className="overflow-hidden whitespace-nowrap"
                  >
                    {navLabels[LOGOUT_ITEM.label] || LOGOUT_ITEM.label}
                  </motion.span>
                )}
              </AnimatePresence>
            </button>
          </div>

          <div className="border-t border-gray-200/60 p-3 dark:border-white/[0.06]">
            <Link
              href="/profile"
              className="flex items-center gap-3 rounded-xl bg-gray-100/80 p-3 transition-all duration-200 hover:bg-gray-100 dark:bg-white/[0.03] dark:hover:bg-white/[0.06]"
            >
              <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-violet-600 to-indigo-600 shadow-lg shadow-violet-500/20">
                {user?.avatar ? (
                  <img src={user.avatar} alt={user.name || ""} className="h-full w-full object-cover" />
                ) : (
                  <span className="text-sm font-bold text-white">
                    {user?.name
                      ? user.name
                          .split(" ")
                          .map((n) => n[0])
                          .join("")
                          .toUpperCase()
                          .slice(0, 2)
                      : "A"}
                  </span>
                )}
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
            </Link>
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
