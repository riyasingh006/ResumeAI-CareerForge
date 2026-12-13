"use client"

import { useEffect } from "react"
import { useSession } from "@/lib/auth-client"
import { useAppStore } from "@/store"

interface ExtendedUser {
  id: string
  name?: string | null
  email?: string | null
  image?: string | null
  username?: string | null
  bio?: string | null
  phone?: string | null
  location?: string | null
}

export default function SessionProvider({
  children,
}: {
  children: React.ReactNode
}) {
  const { data: session, isPending } = useSession()
  const login = useAppStore((s) => s.login)
  const logout = useAppStore((s) => s.logout)
  const updateUser = useAppStore((s) => s.updateUser)
  const isAuthenticated = useAppStore((s) => s.isAuthenticated)
  const storeUserId = useAppStore((s) => s.user?.id)

  useEffect(() => {
    if (isPending) return

    const u = session?.user as ExtendedUser | undefined

    if (u) {
      const userData = {
        id: u.id,
        name: u.name || "",
        email: u.email || "",
        avatar: u.image || "",
        plan: "free" as const,
        username: u.username || "",
        bio: u.bio || "",
        phone: u.phone || "",
        location: u.location || "",
      }

      if (!isAuthenticated || !storeUserId || storeUserId !== u.id) {
        login(userData)
      } else {
        updateUser({
          name: u.name || undefined,
          email: u.email || undefined,
          avatar: u.image || undefined,
          username: u.username || undefined,
          bio: u.bio || undefined,
          phone: u.phone || undefined,
          location: u.location || undefined,
        })
      }
    } else if (isAuthenticated) {
      logout()
    }
  }, [session, isPending, isAuthenticated, storeUserId, login, logout, updateUser])

  return <>{children}</>
}
