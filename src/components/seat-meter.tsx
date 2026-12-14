import { getTranslations } from "next-intl/server";

export async function SeatMeter({ active, capacity }: { active: number; capacity: number }) {
  const t = await getTranslations("classes");
  const pct = Math.min(100, Math.round((active / Math.max(1, capacity)) * 100));
  const full = active >= capacity;
  return (
    <div className="flex flex-col gap-1">
      <div className="flex justify-between text-sm">
        <span>{t("seats")}</span>
        <span className="tabular-nums">{t("seatsValue", { active, capacity })}{full && <> · <strong>{t("full")}</strong></>}</span>
      </div>
      <div className="h-1.5 rounded-full bg-muted" role="meter" aria-valuemin={0} aria-valuemax={capacity} aria-valuenow={active} aria-label={t("seats")}>
        <div className={full ? "h-full rounded-full bg-amber-500" : "h-full rounded-full bg-primary"} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}
