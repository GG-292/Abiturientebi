import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth/session";

export default async function DashboardIndex() {
  const user = await requireUser();
  redirect(user.role === "admin" ? "/admin" : `/dashboard/${user.role}`);
}
