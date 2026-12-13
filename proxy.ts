import { NextRequest, NextResponse } from "next/server"
import { getSessionCookie } from "better-auth/cookies"

const PROTECTED_ROUTES = [
  "/dashboard",
  "/upload",
  "/builder",
  "/analysis",
  "/cover-letter",
  "/interview",
  "/skill-gap",
  "/settings",
  "/admin",
  "/analytics",
  "/recruiter",
  "/resources",
  "/profile",
  "/help",
]

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl

  const isProtected = PROTECTED_ROUTES.some(
    (route) => pathname === route || pathname.startsWith(route + "/")
  )

  if (!isProtected) {
    return NextResponse.next()
  }

  const sessionCookie = getSessionCookie(request)

  if (!sessionCookie) {
    return NextResponse.redirect(new URL("/login", request.url))
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/upload/:path*",
    "/builder/:path*",
    "/analysis/:path*",
    "/cover-letter/:path*",
    "/interview/:path*",
    "/skill-gap/:path*",
    "/settings/:path*",
    "/admin/:path*",
    "/analytics/:path*",
    "/recruiter/:path*",
    "/resources/:path*",
    "/profile/:path*",
    "/help/:path*",
  ],
}
