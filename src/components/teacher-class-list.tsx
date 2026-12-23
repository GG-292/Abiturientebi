import Link from "next/link";
import { glueDash } from "@/lib/format";
import { getTranslations } from "next-intl/server";
import { CircleCheck, EyeOff, Pencil, Plus, Users } from "lucide-react";
import type { ClassView } from "@/lib/classes";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button-link";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia } from "@/components/ui/empty";
import { TopicChecklist } from "./topic-checklist";
import { ClassStatusControl } from "./class-status-control";
import { SeatMeter } from "./seat-meter";
import { ScheduleText } from "./schedule-text";

export async function TeacherClassList({ classes }: { classes: ClassView[] }) {
  const t = await getTranslations("dashboard.teacher");
  const cat = await getTranslations("catalog");
  return (
    <section aria-labelledby="my-classes" className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 id="my-classes" className="text-2xl font-semibold">
          {t("classes")}
          {classes.length > 0 && <span className="ml-3 font-sans text-xl font-normal text-muted-foreground tabular-nums">{classes.length}</span>}
        </h2>
        <ButtonLink href="/dashboard/teacher/classes/new" size="lg">
          <Plus aria-hidden />
          {t("newClass")}
        </ButtonLink>
      </div>
      {classes.length === 0 ? (
        <Empty>
          <EmptyHeader>
            <EmptyMedia variant="icon"><Users aria-hidden /></EmptyMedia>
            <EmptyDescription className="text-base">{t("noClasses")}</EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <ButtonLink href="/dashboard/teacher/classes/new" variant="outline">
              <Plus aria-hidden />
              {t("newClass")}
            </ButtonLink>
          </EmptyContent>
        </Empty>
      ) : (
        <ul className="grid grid-cols-1 gap-6">
          {classes.map((c) => (
            <li key={c.id} className="min-w-0">
              <Card className={c.status !== "active" ? "bg-muted/40" : undefined}>
                <CardHeader className="gap-3">
                  <div className="flex flex-wrap items-center gap-2">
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
                  <CardTitle>
                    <Link href={`/classes/${c.id}`} className="hover:underline">{glueDash(c.title)}</Link>
                  </CardTitle>
                  <p className="text-base text-muted-foreground"><ScheduleText slots={c.slots} /></p>
                </CardHeader>
                <CardContent className="flex flex-col gap-6">
                  <SeatMeter active={c.activeCount} capacity={c.capacity} />
                  <TopicChecklist classId={c.id} topics={c.topics} progress={c.progress} />
                </CardContent>
                <CardFooter className="flex-wrap justify-between gap-4">
                  <ButtonLink href={`/dashboard/teacher/classes/${c.id}/edit`} variant="outline">
                    <Pencil aria-hidden />
                    {t("edit")}
                  </ButtonLink>
                  <ClassStatusControl classId={c.id} status={c.status} />
                </CardFooter>
              </Card>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
