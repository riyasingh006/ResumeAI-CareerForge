import { NextResponse } from "next/server"

export async function GET() {
  const clientId = process.env.GITHUB_CLIENT_ID
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"

  if (!clientId) {
    return NextResponse.redirect(
      new URL("/login?error=oauth_not_configured&provider=github", appUrl)
    )
  }

  const redirectUri = `${appUrl}/api/auth/github/callback`
  const scopes = ["read:user", "user:email"].join(" ")

  const githubAuthUrl = new URL("https://github.com/login/oauth/authorize")
  githubAuthUrl.searchParams.set("client_id", clientId)
  githubAuthUrl.searchParams.set("redirect_uri", redirectUri)
  githubAuthUrl.searchParams.set("scope", scopes)

  return NextResponse.redirect(githubAuthUrl)
}
