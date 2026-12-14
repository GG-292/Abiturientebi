import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { connectDB } from "@/lib/db";
import { UserModel, type Role } from "@/models/User";
import { isMockMode, mockStore } from "@/lib/mock/store";
import { SESSION_COOKIE, SESSION_MAX_AGE, signSession, verifySession, type SessionPayload } from "./jwt";

/** Set the session cookie. Call only from Route Handlers or Server Functions. */
export async function setSessionCookie(payload: SessionPayload) {
  const token = await signSession(payload);
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_MAX_AGE,
  });
}

export async function clearSessionCookie() {
  (await cookies()).delete(SESSION_COOKIE);
}

/** Token claims only (no DB hit). Good for UI hints, not for authorization. */
export async function getSession() {
  return verifySession((await cookies()).get(SESSION_COOKIE)?.value);
}

/** Authoritative: re-reads the user from DB so role/status changes apply immediately. */
export async function getCurrentUser() {
  const session = await getSession();
  if (!session) return null;
  if (isMockMode()) {
    const u = mockStore().users.find((x) => x.id === session.sub);
    if (!u || u.status === "banned") return null;
    return { id: u.id, email: u.email, name: u.name, role: u.role, status: u.status, locale: u.locale };
  }
  await connectDB();
  const user = await UserModel.findById(session.sub).lean();
  if (!user || user.status === "banned") return null;
  return { id: String(user._id), email: user.email, name: user.name, role: user.role, status: user.status, locale: user.locale };
}

export type CurrentUser = NonNullable<Awaited<ReturnType<typeof getCurrentUser>>>;

/** For pages: redirect to /login if signed out, to /dashboard if wrong role. */
export async function requireUser(roles?: Role[]) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (roles && !roles.includes(user.role)) redirect("/dashboard");
  return user;
}
