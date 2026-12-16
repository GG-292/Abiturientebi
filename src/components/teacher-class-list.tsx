import Link from "next/link";
import { glueDash } from "@/lib/format";
import { getTranslations } from "next-intl/server";
import { CircleCheck, EyeOff, Pencil, Plus } from "lucide-react";
import type { ClassView } from "@/lib/classes";
import { buttonVariants } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { TopicChecklist } from "./topic-checklist";
import { ClassStatusControl } from "./class-status-control";
import { SeatMeter } from "./seat-meter";
import { ScheduleText } from "./schedule-text";

export async function TeacherClassList({ classes }: { classes: ClassView[] }) {
  const t = await getTranslations("dashboard.teacher");
  const cat = await getTranslations("catalog");
  return (
    <section aria-labelledby="my-classes" className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="my-classes" className="text-xl font-semibold">
          {t("classes")}
          {classes.length > 0 && <span className="ml-2 font-sans text-base font-normal text-muted-foreground tabular-nums">{classes.length}</span>}
        </h2>
        <Link href="/dashboard/teacher/classes/new" className={cn(buttonVariants(), "h-9 px-3")}>
          <Plus aria-hidden />
          {t("newClass")}
        </Link>
      </div>
      {classes.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed p-8 text-center">
          <p className="text-sm text-muted-foreground text-pretty">{t("noClasses")}</p>
          <Link href="/dashboard/teacher/classes/new" className={buttonVariants({ variant: "outline" })}>
            <Plus aria-hidden />
            {t("newClass")}
          </Link>
        </div>
      ) : (
        <ul className="grid gap-4 xl:grid-cols-2">
          {classes.map((c) => (
            <li key={c.id} className="min-w-0">
              <Card className={cn("h-full", c.status !== "active" && "bg-muted/40")}>
                <CardHeader className="gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Badge variant="secondary">{cat(`subjects.${c.subject}`)}</Badge>
                    <Badge variant="outline">{cat(`levels.${c.targetLevel}`)}</Badge>
                    <Badge variant="outline">{cat(`formats.${c.format}`)}</Badge>
                    {c.status === "hidden" && (
                      <Badge variant="outline" className="border-dashed text-muted-foreground">
                        <EyeOff aria-hidden />
                        {t("status.hidden")}
                      </Badge>
                    )}
                    {c.status === "finished" && (
                      <Badge variant="outline" className="bg-muted text-muted-foreground">
                        <CircleCheck aria-hidden />
                        {t("status.finished")}
                      </Badge>
                    )}
                  </div>
                  <CardTitle className="font-heading text-lg leading-snug">
                    <Link href={`/classes/${c.id}`} className="hover:underline">{glueDash(c.title)}</Link>
                  </CardTitle>
                  <p className="text-sm text-muted-foreground"><ScheduleText slots={c.slots} /></p>
                </CardHeader>
                <CardContent className="flex flex-1 flex-col gap-4">
                  <SeatMeter active={c.activeCount} capacity={c.capacity} />
                  <TopicChecklist classId={c.id} topics={c.topics} progress={c.progress} />
                  <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t pt-3">
                    <Link href={`/dashboard/teacher/classes/${c.id}/edit`} className={buttonVariants({ variant: "outline", size: "sm" })}>
                      <Pencil aria-hidden />
                      {t("edit")}
                    </Link>
                    <ClassStatusControl classId={c.id} status={c.status} />
                  </div>
                </CardContent>
              </Card>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
