import { getTranslations } from "next-intl/server";
import { Building2, Handshake, UserCheck } from "lucide-react";
import { requireUser } from "@/lib/auth/session";
import { DashboardShell } from "@/components/dashboard-shell";

export default async function AdminPage() {
  const user = await requireUser(["admin"]);
  const t = await getTranslations("dashboard.admin");
  const items = [
    { key: "pendingTeachers", icon: UserCheck },
    { key: "pendingBusinesses", icon: Building2 },
    { key: "sponsorships", icon: Handshake },
  ] as const;
  return <DashboardShell user={user} title={t("title")} sections={items.map((i) => ({ label: t(i.key), icon: i.icon }))} />;
}
