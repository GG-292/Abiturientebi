import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { CalendarClock, Star } from "lucide-react";
import type { ClassView, SponsorBadge, TeacherSummary } from "@/lib/classes";
import { formatPrice, glueDash, initials } from "@/lib/format";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { imageVariant } from "@/lib/image-url";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { SeatMeter } from "./seat-meter";
import { SponsorBadges } from "./sponsor-badges";
import { ScheduleText } from "./schedule-text";
import { SubjectDot } from "./classes/subject-dot";
import { VerifiedMark } from "./classes/verified-mark";
import { cityLabel } from "./classes/labels";

export async function ClassCard({ c, teacher, sponsors }: { c: ClassView; teacher?: TeacherSummary; sponsors: SponsorBadge[] }) {
  const t = await getTranslations("classes");
  const cat = await getTranslations("catalog");
  return (
    <Card className="relative h-full transition-colors hover:bg-muted/40 has-[a:focus-visible]:ring-3 has-[a:focus-visible]:ring-ring">
      <CardHeader>
        <p className="flex flex-wrap items-center gap-x-2 text-sm text-muted-foreground">
          <span className="inline-flex items-center gap-2 font-medium whitespace-nowrap text-foreground">
            <SubjectDot subject={c.subject} />
            {cat(`subjects.${c.subject}`)}
          </span>
          <span aria-hidden>·</span>
          <span>{c.targetLevel === "abiturient" ? cat("levelsShort.abiturient") : cat(`levels.${c.targetLevel}`)}</span>
          <span aria-hidden>·</span>
          <span>{c.format === "online" ? cat("formats.online") : cityLabel(cat, c.city) || cat("formats.offline")}</span>
          {c.topics.length > 0 && (
            <>
              <span aria-hidden>·</span>
              <span className="whitespace-nowrap tabular-nums">{t("topicsCount", { count: c.topics.length })}</span>
            </>
          )}
        </p>
        <h3 className="text-xl font-semibold text-pretty">
          <Link href={`/classes/${c.id}`} className="outline-none after:absolute after:inset-0">{glueDash(c.title)}</Link>
        </h3>
      </CardHeader>

      <CardContent className="flex flex-1 flex-col gap-5">
        {teacher && (
          <div className="flex items-center gap-3">
            <Avatar aria-hidden>
              {teacher.avatarUrl && <AvatarImage src={imageVariant(teacher.avatarUrl, 96)} alt="" />}
              <AvatarFallback>{initials(teacher.name)}</AvatarFallback>
            </Avatar>
            <div className="min-w-0">
              <p className="flex items-center gap-1.5 text-base font-medium">
                <span className="truncate">{teacher.name}</span>
                <VerifiedMark label={t("verifiedTeacher")} />
              </p>
              {teacher.ratingCount > 0 && (
                <p className="inline-flex items-center gap-1 text-sm text-muted-foreground tabular-nums" title={t("rating", { avg: teacher.ratingAvg.toFixed(1), count: teacher.ratingCount })}>
                  <Star aria-hidden className="size-4 fill-current" />
                  {teacher.ratingAvg.toFixed(1)} ({teacher.ratingCount})
                </p>
              )}
            </div>
          </div>
        )}
        <p className="flex items-start gap-3 text-base">
          <CalendarClock aria-hidden className="mt-1 size-5 shrink-0 text-muted-foreground" />
          <ScheduleText slots={c.slots} />
        </p>
        <SponsorBadges sponsors={sponsors} />
      </CardContent>

      <CardFooter className="grid grid-cols-[auto_minmax(0,1fr)] items-start gap-x-6">
        <p className="text-xl font-semibold whitespace-nowrap tabular-nums">
          {c.pricePerMonth > 0 ? t("pricePerMonth", { price: formatPrice(c.pricePerMonth) }) : t("free")}
        </p>
        <SeatMeter active={c.activeCount} capacity={c.capacity} />
      </CardFooter>
    </Card>
  );
}
