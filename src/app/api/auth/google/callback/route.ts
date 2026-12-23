import { cookies } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";
import { connectDB } from "@/lib/db";
import { UserModel } from "@/models/User";
import { createAccount } from "@/lib/auth/account";
import { GOOGLE_COOKIE, GOOGLE_COOKIE_PATH, fetchGoogleUser } from "@/lib/auth/google";
import { setSessionCookie } from "@/lib/auth/session";
import { safeNext } from "@/lib/safe-next";
import { googleCookieSchema } from "@/lib/validation";

function parseCookie(value: string | undefined) {
  try {
    return googleCookieSchema.parse(JSON.parse(value ?? ""));
  } catch {
    return null;
  }
}

export async function GET(req: NextRequest) {
  const jar = await cookies();
  const saved = parseCookie(jar.get(GOOGLE_COOKIE)?.value);
  jar.delete({ name: GOOGLE_COOKIE, path: GOOGLE_COOKIE_PATH });

  const fail = (error: string, mode = saved?.request.mode ?? "login") => {
    const url = new URL(`/${mode}`, req.url);
    url.searchParams.set("error", error);
    if (saved?.request.next) url.searchParams.set("next", saved.request.next);
    if (mode === "register" && saved?.request.mode === "register") url.searchParams.set("role", saved.request.role);
    return NextResponse.redirect(url);
  };

  const code = req.nextUrl.searchParams.get("code");
  if (!saved || !code || req.nextUrl.searchParams.get("state") !== saved.state) return fail("google_failed");

  try {
    const google = await fetchGoogleUser(req.url, code, saved.nonce);
    await connectDB();
    let user = await UserModel.findOne({ googleId: google.googleId });
    if (!user) {
      // Never auto-link: password sign-up does not verify emails, so whoever
      // registered this address first may not be its owner.
      if (await UserModel.exists({ email: google.email })) return fail("google_email_taken", "login");
      // New people pick a role on /register first.
      if (saved.request.mode === "login") return fail("google_no_account", "register");
      user = await createAccount({ ...google, role: saved.request.role, companyName: saved.request.companyName });
    }
    if (user.status === "banned") return fail("banned", "login");

    await setSessionCookie({ sub: String(user._id), role: user.role, status: user.status, name: user.name });
    return NextResponse.redirect(new URL(safeNext(saved.request.next), req.url));
  } catch (err) {
    console.error("Google sign-in", err);
    return fail("google_failed");
  }
}
