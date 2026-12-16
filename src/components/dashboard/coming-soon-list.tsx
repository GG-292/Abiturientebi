import { getTranslations } from "next-intl/server";
import type { LucideIcon } from "lucide-react";

export type SoonItem = { label: string; icon: LucideIcon };

/** Planned, not-yet-built sections: one compact muted list instead of empty cards. */
export async function ComingSoonList({ items }: { items: SoonItem[] }) {
  const t = await getTranslations("dashboard");
  if (!items.length) return null;
  return (
    <section aria-labelledby="coming-soon" className="rounded-xl border border-dashed bg-muted/40 p-4">
      <h2 id="coming-soon" className="text-base font-semibold">{t("soonTitle")}</h2>
      <p className="mt-0.5 text-xs text-muted-foreground text-pretty">{t("soonBody")}</p>
      <ul className="mt-3 flex flex-col divide-y divide-border/70">
        {items.map(({ label, icon: Icon }) => (
          <li key={label} className="flex items-center gap-3 py-2 text-sm text-muted-foreground">
            <Icon className="size-4 shrink-0" aria-hidden />
            <span className="min-w-0 flex-1">{label}</span>
            <span className="shrink-0 rounded-full border px-2 py-0.5 text-[0.7rem] font-medium">{t("soon")}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
