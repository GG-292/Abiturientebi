import Link from "next/link";
import { getTranslations } from "next-intl/server";
import type { ClassView, SponsorBadge, TeacherSummary } from "@/lib/classes";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { SeatMeter } from "./seat-meter";
import { SponsorBadges } from "./sponsor-badges";
import { ScheduleText } from "./schedule-text";

export async function ClassCard({ c, teacher, sponsors }: { c: ClassView; teacher?: TeacherSummary; sponsors: SponsorBadge[] }) {
  const t = await getTranslations("classes");
  const cat = await getTranslations("catalog");
  return (
    <Card className="relative transition-colors hover:bg-muted/40">
      <CardHeader className="gap-2">
        <div className="flex flex-wrap gap-1.5">
          <Badge variant="secondary">{cat(`subjects.${c.subject}`)}</Badge>
          <Badge variant="outline">{cat(`levels.${c.targetLevel}`)}</Badge>
          <Badge variant="outline">{c.format === "online" ? cat("formats.online") : c.city}</Badge>
        </div>
        <CardTitle className="text-base">
          <Link href={`/classes/${c.id}`} className="after:absolute after:inset-0">{c.title}</Link>
        </CardTitle>
        {teacher && (
          <p className="text-sm text-muted-foreground">
            {teacher.name}
            {teacher.ratingCount > 0 && <> · ★ {teacher.ratingAvg.toFixed(1)} ({teacher.ratingCount})</>}
          </p>
        )}
      </CardHeader>
      <CardContent className="flex flex-col gap-3 text-sm">
        <p className="text-muted-foreground"><ScheduleText slots={c.slots} /></p>
        <SeatMeter active={c.activeCount} capacity={c.capacity} />
        <div className="flex items-center justify-between">
          <span className="font-medium">{c.pricePerMonth > 0 ? t("pricePerMonth", { price: c.pricePerMonth }) : t("free")}</span>
          {c.topics.length > 0 && <span className="text-muted-foreground">{t("topicsCount", { count: c.topics.length })}</span>}
        </div>
        <SponsorBadges sponsors={sponsors} />
      </CardContent>
    </Card>
  );
}
