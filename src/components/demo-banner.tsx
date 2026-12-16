import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { FlaskConical } from "lucide-react";
import { isMockMode } from "@/lib/mock/store";

export async function DemoBanner() {
  if (!isMockMode()) return null;
  const t = await getTranslations("demo");
  return (
    <div className="border-b border-primary/15 bg-secondary px-4 py-1.5 text-xs text-secondary-foreground">
      <p className="mx-auto flex max-w-6xl items-center justify-center gap-1.5 whitespace-nowrap">
        <FlaskConical className="size-3.5 shrink-0" aria-hidden />
        <span className="truncate sm:hidden">{t("bannerShort")}</span>
        <span className="hidden truncate sm:inline">{t("banner")}</span>
        <Link href="/login" className="shrink-0 font-medium underline">{t("login")}</Link>
      </p>
    </div>
  );
}
