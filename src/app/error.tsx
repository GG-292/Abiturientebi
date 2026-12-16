"use client";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { DatabaseZap, RotateCcw, TriangleAlert } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";

// Root error boundary. Most common local cause: MONGODB_URI not set yet.
export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const t = useTranslations("common");
  const noDb = /MONGODB_URI|ECONNREFUSED|querySrv|Server selection/i.test(error.message);
  const Icon = noDb ? DatabaseZap : TriangleAlert;
  return (
    <section className="px-4 py-16 sm:py-24">
      <div className="mx-auto flex max-w-xl flex-col items-start gap-4 rounded-xl border bg-card p-6 shadow-[0_8px_24px_-16px_oklch(0.22_0.03_262/0.25)] sm:p-8">
        <span className="flex size-10 items-center justify-center rounded-full bg-warning-soft text-warning-foreground">
          <Icon className="size-5" aria-hidden />
        </span>
        <h1 className="text-2xl font-semibold">{noDb ? t("errorDbTitle") : t("errorTitle")}</h1>
        <p className="text-muted-foreground text-pretty">{noDb ? t("errorDbBody") : t("errorBody")}</p>
        {error.digest && <p className="font-mono text-xs text-muted-foreground">{error.digest}</p>}
        <div className="flex flex-wrap gap-2">
          <Button onClick={reset} className="h-9 px-3">
            <RotateCcw aria-hidden />
            {t("tryAgain")}
          </Button>
          <Link href="/" className={buttonVariants({ variant: "ghost", className: "h-9" })}>{t("goHome")}</Link>
        </div>
      </div>
    </section>
  );
}
