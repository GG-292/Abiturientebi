import { getTranslations } from "next-intl/server";
import { cn } from "@/lib/utils";

export async function SeatMeter({ active, capacity }: { active: number; capacity: number }) {
  const t = await getTranslations("classes");
  const pct = Math.min(100, Math.round((active / Math.max(1, capacity)) * 100));
  const full = active >= capacity;
  const left = Math.max(0, capacity - active);
  return (
    <div className="flex min-w-0 flex-col gap-1">
      <div className="flex items-baseline justify-between gap-2 text-sm">
        <span className="text-muted-foreground">{t("seats")}</span>
        <span className={cn("font-medium tabular-nums", full && "text-warning-foreground")}>{t("seatsValue", { active, capacity })}</span>
      </div>
      <div className={cn("h-1.5 rounded-full", full ? "bg-warning-soft" : "bg-muted")} role="meter" aria-valuemin={0} aria-valuemax={capacity} aria-valuenow={active} aria-label={t("seats")}>
        <div className={cn("h-full rounded-full", full ? "bg-warning" : "bg-primary")} style={{ width: `${pct}%` }} />
      </div>
      <p className={cn("text-xs tabular-nums", full ? "font-medium text-warning-foreground" : "text-muted-foreground")}>
        {full ? t("fullWaitlist") : t("seatsLeft", { count: left })}
      </p>
    </div>
  );
}
