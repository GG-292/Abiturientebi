import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, verifySession } from "@/lib/auth/jwt";

// Optimistic checks only. Pages/route handlers re-check against the DB.
const ROLE_PREFIXES: Record<string, string> = {
  "/dashboard/teacher": "teacher",
  "/dashboard/student": "student",
  "/dashboard/business": "business",
  "/admin": "admin",
};

export async function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const session = await verifySession(req.cookies.get(SESSION_COOKIE)?.value);

  if (!session) {
    const url = new URL("/login", req.url);
    url.searchParams.set("next", pathname);
    return NextResponse.redirect(url);
  }

  const required = Object.entries(ROLE_PREFIXES).find(([p]) => pathname.startsWith(p))?.[1];
  if (required && session.role !== required) {
    return NextResponse.redirect(new URL("/dashboard", req.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/admin/:path*"],
};
