import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { CalendarClock, Star } from "lucide-react";
import type { ClassView, SponsorBadge, TeacherSummary } from "@/lib/classes";
import { formatPrice, glueDash } from "@/lib/format";
import { Card } from "@/components/ui/card";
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
    <Card className="relative gap-3 transition-colors hover:bg-muted/40 has-[a:focus-visible]:ring-2 has-[a:focus-visible]:ring-ring">
      <div className="flex flex-col gap-1 px-4">
        <h3 className="text-base leading-snug font-semibold text-pretty">
          <Link href={`/classes/${c.id}`} className="outline-none after:absolute after:inset-0">{glueDash(c.title)}</Link>
        </h3>
        {teacher && (
          <p className="flex flex-wrap items-center gap-x-1.5 text-sm">
            <span className="font-medium">{teacher.name}</span>
            <VerifiedMark label={t("verifiedTeacher")} />
            {teacher.ratingCount > 0 && (
              <span className="inline-flex items-center gap-0.5 text-muted-foreground tabular-nums" title={t("rating", { avg: teacher.ratingAvg.toFixed(1), count: teacher.ratingCount })}>
                <Star aria-hidden className="size-3.5 fill-current" />
                {teacher.ratingAvg.toFixed(1)} ({teacher.ratingCount})
              </span>
            )}
          </p>
        )}
        <p className="flex flex-wrap items-center gap-x-1.5 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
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
      </div>

      <p className="flex items-start gap-2 px-4 text-sm">
        <CalendarClock aria-hidden className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
        <ScheduleText slots={c.slots} />
      </p>

      <div className="mx-4 grid grid-cols-[auto_minmax(0,1fr)] items-start gap-x-5 border-t pt-3">
        <p className="text-base font-semibold whitespace-nowrap tabular-nums">
          {c.pricePerMonth > 0 ? t("pricePerMonth", { price: formatPrice(c.pricePerMonth) }) : t("free")}
        </p>
        <SeatMeter active={c.activeCount} capacity={c.capacity} />
      </div>

      {sponsors.length > 0 && (
        <div className="px-4">
          <SponsorBadges sponsors={sponsors} />
        </div>
      )}
    </Card>
  );
}
