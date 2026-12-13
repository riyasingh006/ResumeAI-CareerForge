"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { useSession } from "@/lib/auth-client"

export default function LandingGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const { data: session, isPending } = useSession()
  const isAuthenticated = !!session?.user

  useEffect(() => {
    if (isPending) return

    if (isAuthenticated) {
      router.replace("/dashboard")
      return
    }

    // Direct loads like /#features: re-run the native anchor scroll once
    // the guarded content has actually mounted.
    const { hash } = window.location
    if (hash) {
      const el = document.getElementById(hash.slice(1))
      if (el) el.scrollIntoView()
    }
  }, [isPending, isAuthenticated, router])

  if (isPending || isAuthenticated) {
    return null
  }

  return <>{children}</>
}
