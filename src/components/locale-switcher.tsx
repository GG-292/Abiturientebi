"use client";
import { useLocale, useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { Globe } from "lucide-react";
import { setLocale } from "@/i18n/actions";
import { Button } from "@/components/ui/button";

export function LocaleSwitcher() {
  const t = useTranslations("common");
  const locale = useLocale();
  const router = useRouter();
  const [pending, start] = useTransition();
  const next = locale === "ka" ? "en" : "ka";
  return (
    <Button
      variant="ghost"
      size="sm"
      className="h-10 text-muted-foreground sm:h-7"
      disabled={pending}
      onClick={() => start(async () => { await setLocale(next); router.refresh(); })}
      aria-label={t("switchLanguage")}
    >
      <Globe aria-hidden />
      <span lang={next}>{next === "en" ? "EN" : "ქარ"}</span>
    </Button>
  );
}
