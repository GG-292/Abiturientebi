import { getTranslations } from "next-intl/server";
import { requireUser } from "@/lib/auth/session";
import { DashboardShell } from "@/components/dashboard-shell";

export default async function StudentDashboard() {
  const user = await requireUser(["student"]);
  const t = await getTranslations("dashboard.student");
  const keys = ["applications","classes","timetable","chat"] as const;
  return <DashboardShell user={user} title={t("title")} sections={keys.map((k) => t(k))} />;
}
