import { getTranslations } from "next-intl/server";
import { HeartHandshake } from "lucide-react";
import type { SponsorBadge } from "@/lib/classes";

/** "Sponsored by" credit line. Visible, but quieter than the class facts. */
export async function SponsorBadges({ sponsors }: { sponsors: SponsorBadge[] }) {
  if (!sponsors.length) return null;
  const t = await getTranslations("classes");
  return (
    <p className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[0.8125rem] text-muted-foreground">
      <HeartHandshake aria-hidden className="size-4 shrink-0" />
      <span>{t("sponsoredBy")}</span>
      {sponsors.map((s, i) => (
        <span key={s.businessId} className="font-medium text-foreground">
          {s.name}{i < sponsors.length - 1 && <span className="font-normal text-muted-foreground">,</span>}
        </span>
      ))}
    </p>
  );
}
