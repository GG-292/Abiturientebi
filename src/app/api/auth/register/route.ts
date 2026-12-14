import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { UserModel } from "@/models/User";
import { BusinessProfileModel, StudentProfileModel, TeacherProfileModel } from "@/models/Profiles";
import { hashPassword } from "@/lib/auth/password";
import { setSessionCookie } from "@/lib/auth/session";
import { registerSchema } from "@/lib/validation";
import { jsonError, zodError } from "@/lib/api";
import { isMockMode } from "@/lib/mock/store";

export async function POST(req: Request) {
  const parsed = registerSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return zodError(parsed.error);
  const { name, email, password, role, companyName } = parsed.data;

  if (isMockMode()) return jsonError(503, "demo_mode");
  await connectDB();
  if (await UserModel.exists({ email })) return jsonError(409, "email_taken");

  // Teachers and businesses wait for admin approval.
  const status = role === "student" ? "active" : "pending";
  const user = await UserModel.create({ name, email, role, status, passwordHash: await hashPassword(password) });

  try {
    if (role === "teacher") await TeacherProfileModel.create({ userId: user._id });
    if (role === "student") await StudentProfileModel.create({ userId: user._id });
    if (role === "business") await BusinessProfileModel.create({ userId: user._id, companyName });
  } catch (err) {
    await UserModel.deleteOne({ _id: user._id });
    throw err;
  }

  await setSessionCookie({ sub: String(user._id), role, status, name });
  return NextResponse.json({ user: { id: String(user._id), name, email, role, status } }, { status: 201 });
}
