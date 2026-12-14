import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { isMockMode } from "@/lib/mock/store";

export async function DemoBanner() {
  if (!isMockMode()) return null;
  const t = await getTranslations("demo");
  return (
    <div className="bg-amber-100 px-4 py-1.5 text-center text-xs text-amber-950">
      {t("banner")} <Link href="/login" className="font-medium underline">{t("login")}</Link>
    </div>
  );
}
