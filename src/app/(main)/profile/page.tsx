"use client"

import { useState, useRef } from "react"
import { motion } from "framer-motion"
import {
  UserRound,
  Mail,
  Shield,
  Calendar,
  CreditCard,
  Settings,
  Camera,
  Loader2,
  MapPin,
  Phone,
  AtSign,
  FileText,
} from "lucide-react"
import Link from "next/link"
import { toast } from "sonner"
import { useAppStore } from "@/store"
import { useSession } from "@/lib/auth-client"
import EditProfileDialog from "@/components/profile/edit-profile-dialog"

export default function ProfilePage() {
  const { user, updateUser } = useAppStore()
  const { data: session } = useSession()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [uploading, setUploading] = useState(false)
  const [editOpen, setEditOpen] = useState(false)

  const initials = user?.name
    ? user.name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : "A"

  const createdAt = session?.user?.createdAt
    ? new Date(String(session.user.createdAt)).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })
    : "N/A"

  const provider = (session?.user as Record<string, unknown>)?.accounts
    ? ((session?.user as Record<string, unknown>).accounts as Array<Record<string, string>>)[0]?.providerId || "email"
    : "email"

  const providerDisplay: Record<string, string> = {
    google: "Google",
    github: "GitHub",
    email: "Email & Password",
  }

  const planBadge =
    user?.plan === "pro"
      ? "bg-violet-100 text-violet-700 dark:bg-violet-500/20 dark:text-violet-300"
      : user?.plan === "enterprise"
        ? "bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300"
        : "bg-gray-100 text-gray-600 dark:bg-white/10 dark:text-gray-400"

  const handleAvatarClick = () => {
    fileInputRef.current?.click()
  }

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    const allowedTypes = ["image/jpeg", "image/jpg", "image/png", "image/webp"]
    if (!allowedTypes.includes(file.type)) {
      toast.error("Please upload a JPG, PNG, or WebP image")
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image must be less than 5MB")
      return
    }

    setUploading(true)

    try {
      const formData = new FormData()
      formData.append("avatar", file)

      const res = await fetch("/api/upload/avatar", {
        method: "POST",
        body: formData,
      })

      const data = await res.json()

      if (!res.ok) {
        toast.error(data.error || "Failed to upload avatar")
        return
      }

      updateUser({ avatar: data.url })
      toast.success("Avatar updated successfully")
    } catch {
      toast.error("Failed to upload avatar")
    } finally {
      setUploading(false)
      if (fileInputRef.current) {
        fileInputRef.current.value = ""
      }
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6 p-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">{"Profile"}</h1>
        <p className="text-sm text-muted-foreground">
          {"View and manage your account details"}
        </p>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm dark:border-white/10 dark:bg-white/[0.02]"
      >
        <div className="relative h-32 bg-gradient-to-r from-violet-600 via-indigo-600 to-blue-600">
          <div className="absolute -bottom-12 left-6">
            <button
              onClick={handleAvatarClick}
              className="group relative"
              disabled={uploading}
            >
              {user?.avatar ? (
                <div className="h-24 w-24 overflow-hidden rounded-2xl border-4 border-white shadow-xl dark:border-gray-950">
                  <img
                    src={user.avatar}
                    alt={user.name || "Avatar"}
                    className="h-full w-full object-cover"
                  />
                </div>
              ) : (
                <div className="flex h-24 w-24 items-center justify-center rounded-2xl border-4 border-white bg-gradient-to-br from-violet-600 to-indigo-600 text-2xl font-bold text-white shadow-xl dark:border-gray-950">
                  {initials}
                </div>
              )}
              <div className="absolute inset-0 flex items-center justify-center rounded-2xl border-4 border-white bg-black/40 opacity-0 transition-opacity group-hover:opacity-100 dark:border-gray-950">
                {uploading ? (
                  <Loader2 className="h-6 w-6 text-white animate-spin" />
                ) : (
                  <Camera className="h-6 w-6 text-white" />
                )}
              </div>
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/jpg,image/png,image/webp"
              onChange={handleAvatarUpload}
              className="hidden"
            />
          </div>
        </div>

        <div className="px-6 pt-16 pb-6">
          <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                {user?.name || "Guest User"}
              </h2>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                {user?.email || "No email available"}
              </p>
              {user?.username && (
                <p className="mt-0.5 flex items-center gap-1 text-sm text-gray-400 dark:text-gray-500">
                  <AtSign className="h-3 w-3" />
                  {user.username}
                </p>
              )}
            </div>
            <button
              onClick={() => setEditOpen(true)}
              className="mt-3 inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-700 shadow-sm transition-colors hover:bg-gray-50 dark:border-white/10 dark:bg-white/5 dark:text-gray-300 dark:hover:bg-white/10 sm:mt-0"
            >
              <Settings className="h-4 w-4" />
              {"Edit Profile"}
            </button>
          </div>

          {user?.bio && (
            <p className="mt-4 text-sm text-gray-600 dark:text-gray-400 rounded-lg bg-gray-50 p-3 dark:bg-white/[0.03]">
              {user.bio}
            </p>
          )}

          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            <InfoCard
              icon={<UserRound className="h-5 w-5" />}
              label={"Full Name"}
              value={user?.name || "Not set"}
              color="text-violet-500"
              bgColor="bg-violet-500/10"
            />
            <InfoCard
              icon={<Mail className="h-5 w-5" />}
              label={"Email Address"}
              value={user?.email || "Not set"}
              color="text-blue-500"
              bgColor="bg-blue-500/10"
            />
            {user?.username && (
              <InfoCard
                icon={<AtSign className="h-5 w-5" />}
                label={"Username"}
                value={user.username}
                color="text-cyan-500"
                bgColor="bg-cyan-500/10"
              />
            )}
            <InfoCard
              icon={<Shield className="h-5 w-5" />}
              label={"Auth Provider"}
              value={providerDisplay[provider] || provider}
              color="text-emerald-500"
              bgColor="bg-emerald-500/10"
            />
            <InfoCard
              icon={<CreditCard className="h-5 w-5" />}
              label={"Membership"}
              value={`${(user?.plan || "free").charAt(0).toUpperCase()}${(user?.plan || "free").slice(1)} Plan`}
              color="text-amber-500"
              bgColor="bg-amber-500/10"
              badge={planBadge}
            />
            {user?.phone && (
              <InfoCard
                icon={<Phone className="h-5 w-5" />}
                label={"Phone"}
                value={user.phone}
                color="text-pink-500"
                bgColor="bg-pink-500/10"
              />
            )}
            {user?.location && (
              <InfoCard
                icon={<MapPin className="h-5 w-5" />}
                label={"Location"}
                value={user.location}
                color="text-orange-500"
                bgColor="bg-orange-500/10"
              />
            )}
            {user?.bio && (
              <InfoCard
                icon={<FileText className="h-5 w-5" />}
                label={"Bio"}
                value={user.bio.length > 50 ? user.bio.slice(0, 50) + "..." : user.bio}
                color="text-teal-500"
                bgColor="bg-teal-500/10"
              />
            )}
            <InfoCard
              icon={<Calendar className="h-5 w-5" />}
              label={"Account Status"}
              value={"Active"}
              color="text-teal-500"
              bgColor="bg-teal-500/10"
            />
            <InfoCard
              icon={<Calendar className="h-5 w-5" />}
              label={"Member Since"}
              value={createdAt}
              color="text-indigo-500"
              bgColor="bg-indigo-500/10"
            />
          </div>
        </div>
      </motion.div>

      <EditProfileDialog open={editOpen} onOpenChange={setEditOpen} />
    </div>
  )
}

function InfoCard({
  icon,
  label,
  value,
  color,
  bgColor,
  badge,
}: {
  icon: React.ReactNode
  label: string
  value: string
  color: string
  bgColor: string
  badge?: string
}) {
  return (
    <div className="flex items-start gap-3 rounded-xl border border-gray-100 p-4 transition-colors hover:bg-gray-50 dark:border-white/[0.06] dark:hover:bg-white/[0.02]">
      <div
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${bgColor} ${color}`}
      >
        {icon}
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-xs font-medium text-gray-500 dark:text-gray-400">
          {label}
        </p>
        {badge ? (
          <span className={`mt-1 inline-block rounded-full px-2 py-0.5 text-xs font-semibold ${badge}`}>
            {value}
          </span>
        ) : (
          <p className="mt-0.5 truncate text-sm font-medium text-gray-900 dark:text-white">
            {value}
          </p>
        )}
      </div>
    </div>
  )
}
