import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { ArrowRight, CalendarDays, MessageSquare, Search, Send, Users } from "lucide-react";
import { requireUser } from "@/lib/auth/session";
import { searchClasses } from "@/lib/classes";
import { DashboardShell } from "@/components/dashboard-shell";
import { ClassCard } from "@/components/class-card";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default async function StudentDashboard() {
  const user = await requireUser(["student"]);
  const [t, result] = await Promise.all([getTranslations("dashboard.student"), searchClasses({ page: 1 })]);
  const upcoming = result.classes.slice(0, 4);
  const items = [
    { key: "applications", icon: Send },
    { key: "classes", icon: Users },
    { key: "timetable", icon: CalendarDays },
    { key: "chat", icon: MessageSquare },
  ] as const;
  return (
    <DashboardShell user={user} title={t("title")} sections={items.map((i) => ({ label: t(i.key), icon: i.icon }))}>
      <section aria-labelledby="find-group" className="flex flex-col items-start gap-3 rounded-xl border bg-card p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div className="max-w-prose">
          <h2 id="find-group" className="text-xl font-semibold">{t("browseTitle")}</h2>
          <p className="mt-1 text-sm text-muted-foreground text-pretty">{t("browseBody")}</p>
        </div>
        <Link href="/classes" className={cn(buttonVariants({ size: "lg" }), "h-10 px-4")}>
          <Search aria-hidden />
          {t("browse")}
        </Link>
      </section>

      <section aria-labelledby="upcoming-groups" className="flex flex-col gap-4">
        <div className="flex items-baseline justify-between gap-4">
          <h2 id="upcoming-groups" className="text-lg font-semibold">{t("upcoming")}</h2>
          {upcoming.length > 0 && (
            <Link href="/classes" className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline">
              {t("seeAll")}
              <ArrowRight className="size-3.5" aria-hidden />
            </Link>
          )}
        </div>
        {upcoming.length === 0 ? (
          <p className="rounded-xl border border-dashed p-6 text-center text-sm text-muted-foreground">{t("upcomingEmpty")}</p>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {upcoming.map((c) => (
              <ClassCard key={c.id} c={c} teacher={result.teachers.get(c.teacherId)} sponsors={result.sponsors.get(c.teacherId) ?? []} />
            ))}
          </div>
        )}
      </section>
    </DashboardShell>
  );
}
