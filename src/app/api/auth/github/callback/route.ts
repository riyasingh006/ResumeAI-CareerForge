import { NextRequest, NextResponse } from "next/server"

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code")
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"

  if (!code) {
    return NextResponse.redirect(
      new URL("/login?error=oauth_failed&provider=github", appUrl)
    )
  }

  const clientId = process.env.GITHUB_CLIENT_ID
  const clientSecret = process.env.GITHUB_CLIENT_SECRET

  if (!clientId || !clientSecret) {
    return NextResponse.redirect(
      new URL("/login?error=oauth_not_configured&provider=github", appUrl)
    )
  }

  try {
    const tokenRes = await fetch("https://github.com/login/oauth/access_token", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        client_id: clientId,
        client_secret: clientSecret,
        code,
      }),
    })

    if (!tokenRes.ok) {
      return NextResponse.redirect(
        new URL("/login?error=oauth_failed&provider=github", appUrl)
      )
    }

    const tokens = await tokenRes.json()

    if (tokens.error) {
      return NextResponse.redirect(
        new URL("/login?error=oauth_failed&provider=github", appUrl)
      )
    }

    const userRes = await fetch("https://api.github.com/user", {
      headers: {
        Authorization: `Bearer ${tokens.access_token}`,
        Accept: "application/vnd.github+json",
      },
    })

    if (!userRes.ok) {
      return NextResponse.redirect(
        new URL("/login?error=oauth_failed&provider=github", appUrl)
      )
    }

    const githubUser = await userRes.json()

    let email = githubUser.email
    if (!email) {
      const emailsRes = await fetch("https://api.github.com/user/emails", {
        headers: {
          Authorization: `Bearer ${tokens.access_token}`,
          Accept: "application/vnd.github+json",
        },
      })
      if (emailsRes.ok) {
        const emails = await emailsRes.json()
        const primary = emails.find(
          (e: { primary: boolean; verified: boolean }) => e.primary && e.verified
        )
        if (primary) email = primary.email
        else {
          const verified = emails.find((e: { verified: boolean }) => e.verified)
          if (verified) email = verified.email
        }
      }
    }

    const name = githubUser.name || githubUser.login

    const params = new URLSearchParams({
      provider: "github",
      id: String(githubUser.id),
      name,
      email: email || `${githubUser.login}@users.noreply.github.com`,
      avatar: githubUser.avatar_url || "",
    })

    return NextResponse.redirect(
      new URL(`/auth/callback?${params.toString()}`, appUrl)
    )
  } catch {
    return NextResponse.redirect(
      new URL("/login?error=oauth_network_error&provider=github", appUrl)
    )
  }
}
