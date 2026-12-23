import "server-only";
import { UserModel } from "@/models/User";
import { BusinessProfileModel, StudentProfileModel, TeacherProfileModel } from "@/models/Profiles";

type NewAccount = {
  name: string;
  email: string;
  role: "student" | "teacher" | "business";
  companyName?: string;
} & ({ passwordHash: string } | { googleId: string });

/** Create a user with its role profile. Call connectDB() first. */
export async function createAccount({ companyName, ...data }: NewAccount) {
  // Teachers and businesses wait for admin approval.
  const user = await UserModel.create({ ...data, status: data.role === "student" ? "active" : "pending" });

  try {
    if (data.role === "teacher") await TeacherProfileModel.create({ userId: user._id });
    if (data.role === "student") await StudentProfileModel.create({ userId: user._id });
    if (data.role === "business") await BusinessProfileModel.create({ userId: user._id, companyName });
  } catch (err) {
    await UserModel.deleteOne({ _id: user._id });
    throw err;
  }
  return user;
}
