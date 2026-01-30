import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"
import { getToken } from "next-auth/jwt"

const PUBLIC_ROUTES = [
  "/login",
  "/register",
  "/verify-email",
  "/verification-status",
  "/upload-id",
]

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl

  // Allow public routes
  if (PUBLIC_ROUTES.some(route => pathname.startsWith(route))) {
    return NextResponse.next()
  }

  // Ignore static & api auth routes
  if (
    pathname.startsWith("/api/auth") ||
    pathname.startsWith("/_next") ||
    pathname.startsWith("/favicon.ico")
  ) {
    return NextResponse.next()
  }

  const token = await getToken({
    req,
    secret: process.env.NEXTAUTH_SECRET,
  })

  // 1️⃣ Not logged in
  if (!token) {
    return NextResponse.redirect(new URL("/login", req.url))
  }

  // 2️⃣ Email not verified
  if (!token.emailVerified) {
    return NextResponse.redirect(new URL("/verify-email", req.url))
  }

  // 3️⃣ Student ID not verified
  if (!token.isVerified) {
    return NextResponse.redirect(
      new URL("/verification-status", req.url)
    )
  }

  // 4️⃣ Block banned / rejected users
  if (token.status === "BANNED" || token.status === "REJECTED") {
    return NextResponse.redirect(new URL("/login", req.url))
  }

  // ✅ All good
  return NextResponse.next()
}

export const config = {
  matcher: [
    "/feed/:path*",
    "/profile/:path*",
    "/jobs/:path*",
    "/marketplace/:path*",
    "/chat/:path*",
  ],
}
