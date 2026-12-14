import Link from "next/link";
import { getTranslations } from "next-intl/server";
import type { ClassView } from "@/lib/classes";
import { buttonVariants } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TopicChecklist } from "./topic-checklist";
import { ClassStatusControl } from "./class-status-control";
import { SeatMeter } from "./seat-meter";

export async function TeacherClassList({ classes }: { classes: ClassView[] }) {
  const t = await getTranslations("dashboard.teacher");
  const cat = await getTranslations("catalog");
  return (
    <section aria-labelledby="my-classes" className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h2 id="my-classes" className="text-lg font-semibold">{t("classes")}</h2>
        <Link href="/dashboard/teacher/classes/new" className={buttonVariants()}>{t("newClass")}</Link>
      </div>
      {classes.length === 0 ? (
        <p className="rounded-lg border border-dashed p-8 text-center text-sm text-muted-foreground">{t("noClasses")}</p>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {classes.map((c) => (
            <Card key={c.id}>
              <CardHeader className="gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="secondary">{cat(`subjects.${c.subject}`)}</Badge>
                  <Badge variant="outline">{cat(`levels.${c.targetLevel}`)}</Badge>
                  <Badge variant="outline">{cat(`formats.${c.format}`)}</Badge>
                  {c.status !== "active" && <Badge variant="destructive">{t(`status.${c.status}`)}</Badge>}
                </div>
                <CardTitle>
                  <Link href={`/classes/${c.id}`} className="hover:underline">{c.title}</Link>
                </CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col gap-4">
                <SeatMeter active={c.activeCount} capacity={c.capacity} />
                <TopicChecklist classId={c.id} topics={c.topics} progress={c.progress} />
                <div className="flex flex-wrap items-center gap-2">
                  <Link href={`/dashboard/teacher/classes/${c.id}/edit`} className={buttonVariants({ variant: "outline", size: "sm" })}>{t("edit")}</Link>
                  <ClassStatusControl classId={c.id} status={c.status} />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </section>
  );
}
