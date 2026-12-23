import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { UserModel } from "@/models/User";
import { createAccount } from "@/lib/auth/account";
import { hashPassword } from "@/lib/auth/password";
import { setSessionCookie } from "@/lib/auth/session";
import { registerSchema } from "@/lib/validation";
import { jsonError, zodError } from "@/lib/api";
import { authRateLimited } from "@/lib/rate-limit";

export async function POST(req: Request) {
  if (await authRateLimited(req)) return jsonError(429, "rate_limited");

  const parsed = registerSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return zodError(parsed.error);
  const { name, email, password, role, companyName } = parsed.data;

  await connectDB();
  if (await UserModel.exists({ email })) return jsonError(409, "email_taken");

  const user = await createAccount({ name, email, role, companyName, passwordHash: await hashPassword(password) });
  const { status } = user;

  await setSessionCookie({ sub: String(user._id), role, status, name });
  return NextResponse.json({ user: { id: String(user._id), name, email, role, status } }, { status: 201 });
}
