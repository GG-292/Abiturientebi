import { getTranslations } from "next-intl/server";
import { ChartColumn, GraduationCap, Tag } from "lucide-react";
import { requireUser } from "@/lib/auth/session";
import { DashboardShell } from "@/components/dashboard-shell";

export default async function BusinessDashboard() {
  const user = await requireUser(["business"]);
  const t = await getTranslations("dashboard.business");
  const items = [
    { key: "teachers", icon: GraduationCap },
    { key: "offers", icon: Tag },
    { key: "stats", icon: ChartColumn },
  ] as const;
  return <DashboardShell user={user} title={t("title")} sections={items.map((i) => ({ label: t(i.key), icon: i.icon }))} />;
}
