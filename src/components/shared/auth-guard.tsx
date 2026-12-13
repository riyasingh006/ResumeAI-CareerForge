"use client"

import { useEffect } from "react"
import { useRouter, usePathname } from "next/navigation"
import { useSession } from "@/lib/auth-client"

const PUBLIC_ROUTES = ["/", "/login", "/register", "/forgot-password"]

export default function AuthGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const pathname = usePathname()
  const { data: session, isPending } = useSession()
  const isAuthenticated = !!session?.user

  useEffect(() => {
    if (isPending) return

    if (!isAuthenticated && !PUBLIC_ROUTES.includes(pathname)) {
      router.replace("/")
    }
  }, [isPending, isAuthenticated, pathname, router])

  if (isPending) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-violet-500 border-t-transparent" />
          <p className="text-sm text-gray-500 dark:text-gray-400">Loading...</p>
        </div>
      </div>
    )
  }

  if (!isAuthenticated && !PUBLIC_ROUTES.includes(pathname)) {
    return null
  }

  return <>{children}</>
}
