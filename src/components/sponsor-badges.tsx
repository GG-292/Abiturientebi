import { getTranslations } from "next-intl/server";
import type { SponsorBadge } from "@/lib/classes";

const initials = (name: string) =>
  name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]!.toUpperCase()).join("") || "?";

/** Small "Sponsored by" row. Logos are initials until image uploads exist. */
export async function SponsorBadges({ sponsors }: { sponsors: SponsorBadge[] }) {
  if (!sponsors.length) return null;
  const t = await getTranslations("classes");
  return (
    <div className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
      <span>{t("sponsoredBy")}</span>
      {sponsors.map((s) => (
        <span key={s.businessId} className="inline-flex items-center gap-1 rounded-full border px-1.5 py-0.5" title={s.name}>
          <span aria-hidden className="grid size-4 place-items-center rounded-full bg-muted text-[9px] font-semibold text-foreground">
            {initials(s.name)}
          </span>
          <span className="max-w-28 truncate">{s.name}</span>
        </span>
      ))}
    </div>
  );
}
