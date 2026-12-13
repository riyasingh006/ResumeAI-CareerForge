"use client"

import { useState, useEffect, useRef } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { motion, AnimatePresence } from "framer-motion"
import {
  Bell,
  Menu,
  X,
  Sun,
  Moon,
  Shield,
  ChevronDown,
  FileText,
  User,
  Settings,
  LogOut,
} from "lucide-react"
import { useTheme } from "next-themes"
import { cn } from "@/lib/utils"
import { signOut } from "@/lib/auth-client"
import { useAppStore } from "@/store"
import { NAVIGATION_ITEMS, LOGOUT_ITEM } from "@/lib/navigation"

const navLabels: Record<string, string> = {
  "nav.Dashboard": "Dashboard",
  "nav.Upload Resume": "Upload",
  "nav.Resume Builder": "Builder",
  "nav.Cover Letter": "Cover Letter",
  "nav.Interview Prep": "Interview",
  "nav.Skill Gap": "Skill Gap",
  "nav.Analytics": "Analytics",
  "nav.Resources": "Resources",
  "nav.Profile": "Profile",
  "nav.Settings": "Settings",
  "nav.Help": "Help",
  "nav.Log Out": "Log Out",
  "nav.Admin Panel": "Admin Panel",
}

export default function Navbar() {
  const pathname = usePathname()
  const router = useRouter()
  const { notifications, user, isAuthenticated, logout } = useAppStore()
  const { theme, setTheme } = useTheme()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const [notifOpen, setNotifOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const profileRef = useRef<HTMLDivElement>(null)
  const notifRef = useRef<HTMLDivElement>(null)

  const unreadCount = notifications.filter((n) => !n.read).length

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 10)
    window.addEventListener("scroll", handleScroll)
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  useEffect(() => {
    setMobileOpen(false)
    setProfileOpen(false)
    setNotifOpen(false)
  }, [pathname])

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileOpen(false)
      }
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  const toggleTheme = () => {
    setTheme(theme === "dark" ? "light" : "dark")
  }

  const handleLogout = async () => {
    await signOut()
    logout()
    router.push("/")
  }

  const initials = user?.name
    ? user.name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : "A"

  return (
    <motion.header
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ type: "spring", stiffness: 260, damping: 30 }}
      className={cn(
        "fixed top-0 left-0 right-0 z-50 transition-all duration-300",
        scrolled
          ? "bg-white/80 dark:bg-black/80 backdrop-blur-xl border-b border-gray-200/60 dark:border-white/[0.08] shadow-[0_1px_3px_0_rgba(0,0,0,0.04)] dark:shadow-[0_1px_3px_0_rgba(0,0,0,0.2)]"
          : "bg-white/60 dark:bg-black/50 backdrop-blur-md"
      )}
    >
      <nav className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8">
        <div className="flex h-[72px] items-center justify-between gap-6">

          {/* ── Logo ── */}
          <Link href="/" className="flex shrink-0 items-center gap-2.5 transition-opacity hover:opacity-80">
            <div className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-indigo-600 shadow-lg shadow-violet-500/20">
              <FileText className="h-[18px] w-[18px] text-white" strokeWidth={2.2} />
            </div>
            <span className="bg-gradient-to-r from-violet-600 to-indigo-600 bg-clip-text text-lg font-bold tracking-tight text-transparent dark:from-violet-400 dark:to-indigo-400">
              ResumeAI
            </span>
          </Link>

          {/* ── Center Text Banner ── */}
          <div className="hidden min-w-0 flex-1 items-center justify-center px-2 md:flex md:px-4">
            <div className="text-center">
              <h1 className="text-[13px] font-bold leading-tight text-white sm:text-[15px] lg:text-[17px]">
                Your resume opens doors, but your skills create opportunities.
              </h1>
              <p className="mt-0.5 text-[10px] font-normal leading-tight text-[#B9A0FF] sm:text-[11px] lg:text-[12px]">
                Keep building, keep improving, and let ResumeAI guide your next step.
              </p>
            </div>
          </div>

          {/* ── Right Actions ── */}
          <div className="flex shrink-0 items-center gap-1">

            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              className="flex h-[40px] w-[40px] items-center justify-center rounded-lg text-gray-500 transition-all duration-200 hover:bg-gray-100/80 hover:text-gray-700 hover:translate-y-[-0.5px] dark:text-gray-400 dark:hover:bg-white/[0.06] dark:hover:text-gray-200"
              aria-label="Toggle theme"
            >
              <AnimatePresence mode="wait">
                {theme === "dark" ? (
                  <motion.div
                    key="sun"
                    initial={{ rotate: -90, opacity: 0 }}
                    animate={{ rotate: 0, opacity: 1 }}
                    exit={{ rotate: 90, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    <Sun className="h-[18px] w-[18px]" />
                  </motion.div>
                ) : (
                  <motion.div
                    key="moon"
                    initial={{ rotate: 90, opacity: 0 }}
                    animate={{ rotate: 0, opacity: 1 }}
                    exit={{ rotate: -90, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    <Moon className="h-[18px] w-[18px]" />
                  </motion.div>
                )}
              </AnimatePresence>
            </button>

            {/* Notification Bell */}
            <div className="relative" ref={notifRef}>
              <button
                onClick={() => {
                  setNotifOpen(!notifOpen)
                  setProfileOpen(false)
                }}
                className="relative flex h-[40px] w-[40px] items-center justify-center rounded-lg text-gray-500 transition-all duration-200 hover:bg-gray-100/80 hover:text-gray-700 hover:translate-y-[-0.5px] dark:text-gray-400 dark:hover:bg-white/[0.06] dark:hover:text-gray-200"
                aria-label="Notifications"
              >
                <Bell className="h-[18px] w-[18px]" />
                {unreadCount > 0 && (
                  <motion.span
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="absolute -right-0.5 -top-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white shadow-md shadow-red-500/25"
                  >
                    {unreadCount > 9 ? "9+" : unreadCount}
                  </motion.span>
                )}
              </button>

              <AnimatePresence>
                {notifOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 8, scale: 0.96 }}
                    transition={{ duration: 0.15 }}
                    className="absolute right-0 top-full mt-2 w-80 rounded-xl border border-gray-200 bg-white p-2 shadow-2xl dark:border-white/10 dark:bg-gray-900"
                  >
                    <div className="border-b border-gray-100 px-3 py-2 dark:border-white/10">
                      <h3 className="text-sm font-semibold text-gray-900 dark:text-white">
                        {"Search"}
                      </h3>
                    </div>
                    <div className="max-h-64 overflow-y-auto">
                      {notifications.length === 0 ? (
                        <p className="px-3 py-6 text-center text-sm text-gray-500 dark:text-gray-400">
                          {"Guest User"}
                        </p>
                      ) : (
                        notifications.slice(0, 5).map((n) => (
                          <div
                            key={n.id}
                            className={cn(
                              "rounded-lg px-3 py-2 transition-colors hover:bg-gray-50 dark:hover:bg-white/5",
                              !n.read && "bg-violet-50/50 dark:bg-violet-500/5"
                            )}
                          >
                            <p className="text-sm font-medium text-gray-900 dark:text-white">
                              {n.title}
                            </p>
                            <p className="text-xs text-gray-500 dark:text-gray-400 line-clamp-1">
                              {n.message}
                            </p>
                          </div>
                        ))
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Divider */}
            <div className="mx-1.5 hidden h-6 w-px bg-gray-200 dark:bg-white/[0.08] sm:block" />

            {/* Profile */}
            {isAuthenticated ? (
              <div className="relative hidden sm:block" ref={profileRef}>
                <button
                  onClick={() => {
                    setProfileOpen(!profileOpen)
                    setNotifOpen(false)
                  }}
                  className="flex h-[40px] items-center gap-2 rounded-lg px-2 pr-1 transition-all duration-200 hover:bg-gray-100/80 hover:translate-y-[-0.5px] dark:hover:bg-white/[0.06]"
                >
                  <div className="flex h-[32px] w-[32px] items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-violet-600 to-indigo-600 text-xs font-bold text-white shadow-sm shadow-violet-500/20 ring-2 ring-white/80 dark:ring-black/20">
                    {user?.avatar ? (
                      <img src={user.avatar} alt={user.name || ""} className="h-full w-full object-cover" />
                    ) : (
                      initials
                    )}
                  </div>
                  <ChevronDown
                    className={cn(
                      "h-3.5 w-3.5 text-gray-400 transition-transform duration-200 dark:text-gray-500",
                      profileOpen && "rotate-180"
                    )}
                  />
                </button>

                <AnimatePresence>
                  {profileOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 8, scale: 0.96 }}
                      transition={{ duration: 0.15 }}
                      className="absolute right-0 top-full mt-2 w-56 rounded-xl border border-gray-200 bg-white py-1 shadow-2xl dark:border-white/10 dark:bg-gray-900"
                    >
                      <div className="border-b border-gray-100 px-4 py-3 dark:border-white/10">
                        <p className="text-sm font-semibold text-gray-900 dark:text-white">
                          {user?.name || "User"}
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          {user?.email || ""}
                        </p>
                      </div>
                      <div className="py-1">
                        {[
                          { icon: User, labelKey: "nav.Dashboard", href: "/dashboard" },
                          { icon: Settings, labelKey: "nav.Settings", href: "/settings" },
                          ...(user?.plan === "enterprise"
                            ? [{ icon: Shield, labelKey: "nav.Admin Panel", href: "/admin" }]
                            : []),
                        ].map((item) => (
                          <Link
                            key={item.labelKey}
                            href={item.href}
                            className="flex items-center gap-2.5 px-4 py-2 text-sm text-gray-700 transition-colors hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-white/5"
                          >
                            <item.icon className="h-4 w-4" />
                            {navLabels[item.labelKey] || item.labelKey}
                          </Link>
                        ))}
                      </div>
                      <div className="border-t border-gray-100 py-1 dark:border-white/10">
                        <button
                          onClick={handleLogout}
                          className="flex w-full items-center gap-2.5 px-4 py-2 text-sm text-red-600 transition-colors hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-500/10"
                        >
                          <LogOut className="h-4 w-4" />
                          {"Log Out"}
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <div className="hidden items-center gap-2 sm:flex">
                <Link href="/login">
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="rounded-lg px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-white/10"
                  >
                    Sign In
                  </motion.button>
                </Link>
                <Link href="/register">
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="rounded-lg bg-gradient-to-r from-violet-600 to-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-md shadow-violet-500/25 transition-all hover:shadow-lg hover:shadow-violet-500/30"
                  >
                    Sign Up
                  </motion.button>
                </Link>
              </div>
            )}

            {/* Mobile Menu Button */}
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="flex h-[40px] w-[40px] items-center justify-center rounded-lg text-gray-500 transition-all duration-200 hover:bg-gray-100/80 hover:text-gray-700 dark:text-gray-400 dark:hover:bg-white/[0.06] dark:hover:text-gray-200 lg:hidden"
              aria-label="Toggle menu"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </nav>

      {/* ── Mobile Menu ── */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden border-t border-gray-200 bg-white/90 backdrop-blur-xl dark:border-white/10 dark:bg-black/90 lg:hidden"
          >
            <div className="space-y-1 px-4 py-3">
              {NAVIGATION_ITEMS.map((link) => {
                const isActive = pathname === link.href
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={cn(
                      "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                      isActive
                        ? cn(link.activeBg, link.textColor)
                        : cn(
                            "text-gray-700 dark:text-gray-300",
                            link.hoverBg,
                            "hover:text-gray-900 dark:hover:text-white"
                          )
                    )}
                  >
                    <link.icon className="h-5 w-5" />
                    {navLabels[link.label] || link.label}
                  </Link>
                )
              })}
              <div className="border-t border-gray-100 pt-3 dark:border-white/10">
                {isAuthenticated ? (
                  <button
                    onClick={handleLogout}
                    className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-red-600 transition-colors hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-500/10"
                  >
                    <LOGOUT_ITEM.icon className="h-5 w-5" />
                    {navLabels[LOGOUT_ITEM.label] || LOGOUT_ITEM.label}
                  </button>
                ) : (
                  <div className="flex gap-2">
                    <Link
                      href="/login"
                      className="flex flex-1 items-center justify-center rounded-lg border border-gray-300 px-3 py-2.5 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 dark:border-white/20 dark:text-gray-300 dark:hover:bg-white/5"
                    >
                      Sign In
                    </Link>
                    <Link
                      href="/register"
                      className="flex flex-1 items-center justify-center rounded-lg bg-gradient-to-r from-violet-600 to-indigo-600 px-3 py-2.5 text-sm font-semibold text-white"
                    >
                      Sign Up
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  )
}
