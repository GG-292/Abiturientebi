import { getTranslations } from "next-intl/server";
import { CalendarDays, Handshake, Inbox, MessageSquare } from "lucide-react";
import { requireUser } from "@/lib/auth/session";
import { getTeacherClasses } from "@/lib/classes";
import { DashboardShell } from "@/components/dashboard-shell";
import { TeacherClassList } from "@/components/teacher-class-list";

export default async function TeacherDashboard() {
  const user = await requireUser(["teacher"]);
  const [t, classes] = await Promise.all([getTranslations("dashboard.teacher"), getTeacherClasses(user.id)]);
  // "classes" is rendered for real below; the rest are still placeholders.
  const placeholders = [
    { key: "applications", icon: Inbox },
    { key: "timetable", icon: CalendarDays },
    { key: "sponsors", icon: Handshake },
    { key: "chat", icon: MessageSquare },
  ] as const;
  return (
    <DashboardShell user={user} title={t("title")} sections={placeholders.map((p) => ({ label: t(p.key), icon: p.icon }))}>
      <TeacherClassList classes={classes} />
    </DashboardShell>
  );
}
