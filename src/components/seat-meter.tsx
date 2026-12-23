import { getTranslations } from "next-intl/server";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";

export async function SeatMeter({ active, capacity }: { active: number; capacity: number }) {
  const t = await getTranslations("classes");
  const max = Math.max(1, capacity);
  const full = active >= capacity;
  const left = Math.max(0, capacity - active);
  return (
    <div className="flex min-w-0 flex-col gap-2">
      <div className="flex items-baseline justify-between gap-3 text-sm">
        <span className="text-muted-foreground">{t("seats")}</span>
        <span className={cn("font-semibold tabular-nums", full && "text-warning-foreground")}>{t("seatsValue", { active, capacity })}</span>
      </div>
      <Progress
        value={Math.min(active, max)}
        max={max}
        aria-label={t("seats")}
        aria-valuetext={t("seatsValue", { active, capacity })}
        className={full ? "[&_[data-slot=progress-indicator]]:bg-warning [&_[data-slot=progress-track]]:bg-warning-soft" : undefined}
      />
      <p className={cn("text-xs tabular-nums", full ? "font-medium text-warning-foreground" : "text-muted-foreground")}>
        {full ? t("fullWaitlist") : t("seatsLeft", { count: left })}
      </p>
    </div>
  );
}
