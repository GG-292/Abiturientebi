import { getTranslations } from "next-intl/server";
import { requireUser } from "@/lib/auth/session";
import { DashboardShell } from "@/components/dashboard-shell";

export default async function AdminPage() {
  const user = await requireUser(["admin"]);
  const t = await getTranslations("dashboard.admin");
  const keys = ["pendingTeachers", "pendingBusinesses", "sponsorships"] as const;
  return <DashboardShell user={user} title={t("title")} sections={keys.map((k) => t(k))} />;
}
