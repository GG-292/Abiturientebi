import { cookies } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";
import { GOOGLE_COOKIE, GOOGLE_COOKIE_PATH, googleAuthUrl } from "@/lib/auth/google";
import { authRateLimited } from "@/lib/rate-limit";
import { googleRequestSchema } from "@/lib/validation";

export async function GET(req: NextRequest) {
  const params = Object.fromEntries(req.nextUrl.searchParams);
  const fail = (error: string) =>
    NextResponse.redirect(new URL(`/${params.mode === "register" ? "register" : "login"}?error=${error}`, req.url));

  if (await authRateLimited(req)) return fail("rate_limited");

  const parsed = googleRequestSchema.safeParse(params);
  if (!parsed.success) return fail("validation_error");

  const state = crypto.randomUUID();
  const nonce = crypto.randomUUID();
  try {
    const url = googleAuthUrl(req.url, state, nonce);
    (await cookies()).set(GOOGLE_COOKIE, JSON.stringify({ state, nonce, request: parsed.data }), {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax", // the callback is a top-level navigation from Google
      path: GOOGLE_COOKIE_PATH,
      maxAge: 600,
    });
    return NextResponse.redirect(url);
  } catch (err) {
    console.error("Google sign-in", err);
    return fail("google_failed");
  }
}
