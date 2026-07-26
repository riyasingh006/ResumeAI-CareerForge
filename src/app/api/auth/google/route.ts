import { NextResponse } from "next/server"

export async function GET() {
  const clientId = process.env.GOOGLE_CLIENT_ID
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"

  if (!clientId) {
    return NextResponse.redirect(
      new URL("/login?error=oauth_not_configured&provider=google", appUrl)
    )
  }

  const redirectUri = `${appUrl}/api/auth/google/callback`
  const scopes = ["openid", "email", "profile"].join(" ")

  const googleAuthUrl = new URL("https://accounts.google.com/o/oauth2/v2/auth")
  googleAuthUrl.searchParams.set("client_id", clientId)
  googleAuthUrl.searchParams.set("redirect_uri", redirectUri)
  googleAuthUrl.searchParams.set("response_type", "code")
  googleAuthUrl.searchParams.set("scope", scopes)
  googleAuthUrl.searchParams.set("access_type", "offline")
  googleAuthUrl.searchParams.set("prompt", "select_account")

  return NextResponse.redirect(googleAuthUrl)
}
