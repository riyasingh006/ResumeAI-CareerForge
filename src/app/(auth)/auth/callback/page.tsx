"use client"

import { useEffect, useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { useAppStore } from "@/store"
import { generateId } from "@/lib/auth"
import { Loader2 } from "lucide-react"
import { Suspense } from "react"

function CallbackHandler() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const login = useAppStore((s) => s.login)
  const upsertOAuthUser = useAppStore((s) => s.upsertOAuthUser)
  const [error, setError] = useState("")

  useEffect(() => {
    const provider = searchParams.get("provider")
    const id = searchParams.get("id")
    const name = searchParams.get("name")
    const email = searchParams.get("email")
    const avatar = searchParams.get("avatar")
    const errorParam = searchParams.get("error")

    if (errorParam) {
      const messages: Record<string, string> = {
        oauth_not_configured:
          "OAuth is not configured. Please set up your OAuth credentials in .env.local.",
        oauth_failed: "Authentication failed. Please try again.",
        oauth_network_error:
          "A network error occurred. Please check your connection and try again.",
      }
      const providerName = searchParams.get("provider") || "the provider"
      setError(
        messages[errorParam] ||
          `Failed to sign in with ${providerName}. Please try again.`
      )
      return
    }

    if (!provider || !id || !name || !email) {
      setError("Invalid callback parameters. Please try signing in again.")
      return
    }

    const now = new Date().toISOString()
    const userId = generateId()

    const oauthUser = {
      id: userId,
      name,
      email,
      avatar: avatar || "",
      provider: provider as "google" | "github",
      providerAccountId: id,
      createdAt: now,
    }

    upsertOAuthUser(oauthUser)

    login({
      id: userId,
      name,
      email,
      avatar: avatar || "",
      plan: "free",
      provider: provider as "google" | "github",
      providerAccountId: id,
      createdAt: now,
    })

    router.replace("/dashboard")
  }, [searchParams, login, upsertOAuthUser, router])

  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="mx-auto max-w-md text-center">
          <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/50 dark:text-red-400">
            {error}
          </div>
          <button
            onClick={() => router.replace("/login")}
            className="mt-4 text-sm font-medium text-violet-600 hover:text-violet-500 dark:text-violet-400"
          >
            Back to Sign In
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="flex min-h-screen items-center justify-center">
      <div className="flex flex-col items-center gap-4">
        <Loader2 className="h-8 w-8 animate-spin text-violet-600" />
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Signing you in...
        </p>
      </div>
    </div>
  )
}

export default function AuthCallbackPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-violet-600" />
        </div>
      }
    >
      <CallbackHandler />
    </Suspense>
  )
}
