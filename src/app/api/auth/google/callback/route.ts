import { NextRequest, NextResponse } from "next/server"

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code")
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"

  if (!code) {
    return NextResponse.redirect(
      new URL("/login?error=oauth_failed&provider=google", appUrl)
    )
  }

  const clientId = process.env.GOOGLE_CLIENT_ID
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET

  if (!clientId || !clientSecret) {
    return NextResponse.redirect(
      new URL("/login?error=oauth_not_configured&provider=google", appUrl)
    )
  }

  try {
    const redirectUri = `${appUrl}/api/auth/google/callback`

    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: redirectUri,
        grant_type: "authorization_code",
      }),
    })

    if (!tokenRes.ok) {
      return NextResponse.redirect(
        new URL("/login?error=oauth_failed&provider=google", appUrl)
      )
    }

    const tokens = await tokenRes.json()

    const userRes = await fetch("https://www.googleapis.com/oauth2/v2/userinfo", {
      headers: { Authorization: `Bearer ${tokens.access_token}` },
    })

    if (!userRes.ok) {
      return NextResponse.redirect(
        new URL("/login?error=oauth_failed&provider=google", appUrl)
      )
    }

    const googleUser = await userRes.json()

    const params = new URLSearchParams({
      provider: "google",
      id: googleUser.id,
      name: googleUser.name,
      email: googleUser.email,
      avatar: googleUser.picture || "",
    })

    return NextResponse.redirect(
      new URL(`/auth/callback?${params.toString()}`, appUrl)
    )
  } catch {
    return NextResponse.redirect(
      new URL("/login?error=oauth_network_error&provider=google", appUrl)
    )
  }
}
