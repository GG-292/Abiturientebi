import { getTranslations } from "next-intl/server";
import { ArrowRight, CalendarDays, MessageSquare, Search, Send, Users } from "lucide-react";
import { requireUser } from "@/lib/auth/session";
import { searchClasses } from "@/lib/classes";
import { DashboardShell } from "@/components/dashboard-shell";
import { ClassCard } from "@/components/class-card";
import { ButtonLink } from "@/components/ui/button-link";
import { Card, CardContent } from "@/components/ui/card";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia } from "@/components/ui/empty";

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
      <Card role="region" aria-labelledby="find-group">
        <CardContent className="flex flex-col items-start gap-6">
          <div className="max-w-prose">
            <h2 id="find-group" className="text-2xl font-semibold">{t("browseTitle")}</h2>
            <p className="mt-2 text-base text-muted-foreground text-pretty">{t("browseBody")}</p>
          </div>
          <ButtonLink href="/classes" size="lg">
            <Search aria-hidden />
            {t("browse")}
          </ButtonLink>
        </CardContent>
      </Card>

      <section aria-labelledby="upcoming-groups" className="flex flex-col gap-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 id="upcoming-groups" className="text-2xl font-semibold">{t("upcoming")}</h2>
          {upcoming.length > 0 && (
            <ButtonLink href="/classes" variant="outline">
              {t("seeAll")}
              <ArrowRight aria-hidden />
            </ButtonLink>
          )}
        </div>
        {upcoming.length === 0 ? (
          <Empty>
            <EmptyHeader>
              <EmptyMedia variant="icon"><CalendarDays aria-hidden /></EmptyMedia>
              <EmptyDescription className="text-base">{t("upcomingEmpty")}</EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : (
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
            {upcoming.map((c) => (
              <ClassCard key={c.id} c={c} teacher={result.teachers.get(c.teacherId)} sponsors={result.sponsors.get(c.teacherId) ?? []} />
            ))}
          </div>
        )}
      </section>
    </DashboardShell>
  );
}
