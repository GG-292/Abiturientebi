import { getTranslations } from "next-intl/server";
import { requireUser } from "@/lib/auth/session";
import { DashboardShell } from "@/components/dashboard-shell";

export default async function BusinessDashboard() {
  const user = await requireUser(["business"]);
  const t = await getTranslations("dashboard.business");
  const keys = ["teachers","offers","stats"] as const;
  return <DashboardShell user={user} title={t("title")} sections={keys.map((k) => t(k))} />;
}
