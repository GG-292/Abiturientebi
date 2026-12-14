"use client";
import { useLocale } from "next-intl";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { setLocale } from "@/i18n/actions";
import { Button } from "@/components/ui/button";

export function LocaleSwitcher() {
  const locale = useLocale();
  const router = useRouter();
  const [pending, start] = useTransition();
  const next = locale === "ka" ? "en" : "ka";
  return (
    <Button
      variant="ghost"
      size="sm"
      disabled={pending}
      onClick={() => start(async () => { await setLocale(next); router.refresh(); })}
      aria-label={`Switch language to ${next.toUpperCase()}`}
    >
      {next === "en" ? "EN" : "ქარ"}
    </Button>
  );
}
