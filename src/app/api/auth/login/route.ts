import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { UserModel } from "@/models/User";
import { verifyPassword } from "@/lib/auth/password";
import { setSessionCookie } from "@/lib/auth/session";
import { loginSchema } from "@/lib/validation";
import { jsonError, zodError } from "@/lib/api";
import { authRateLimited } from "@/lib/rate-limit";

export async function POST(req: Request) {
  if (await authRateLimited(req)) return jsonError(429, "rate_limited");

  const parsed = loginSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return zodError(parsed.error);
  const { email, password } = parsed.data;

  await connectDB();
  const user = await UserModel.findOne({ email }).select("+passwordHash");
  if (!user?.passwordHash || !(await verifyPassword(password, user.passwordHash))) return jsonError(401, "invalid_credentials");
  if (user.status === "banned") return jsonError(403, "banned");

  await setSessionCookie({ sub: String(user._id), role: user.role, status: user.status, name: user.name });
  return NextResponse.json({ user: { id: String(user._id), name: user.name, email: user.email, role: user.role, status: user.status } });
}
