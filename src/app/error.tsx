"use client";
import { useTranslations } from "next-intl";
import { DatabaseZap, RotateCcw, TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ButtonLink } from "@/components/ui/button-link";
import { Card, CardContent, CardDescription, CardFooter, CardHeader } from "@/components/ui/card";

// Root error boundary. Most common local cause: MONGODB_URI not set yet.
export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const t = useTranslations("common");
  const noDb = /MONGODB_URI|ECONNREFUSED|querySrv|Server selection/i.test(error.message);
  const Icon = noDb ? DatabaseZap : TriangleAlert;
  return (
    <section className="px-4 py-16 sm:py-24">
      <Card className="mx-auto max-w-2xl shadow-[0_8px_24px_-16px_oklch(0.22_0.03_262/0.25)]">
        <CardHeader className="gap-4">
          <span className="flex size-14 items-center justify-center rounded-xl bg-warning-soft text-warning-foreground">
            <Icon className="size-7" aria-hidden />
          </span>
          <h1 className="text-3xl font-semibold">{noDb ? t("errorDbTitle") : t("errorTitle")}</h1>
          <CardDescription className="text-base text-pretty">{noDb ? t("errorDbBody") : t("errorBody")}</CardDescription>
        </CardHeader>
        {error.digest && <CardContent><p className="font-mono text-xs text-muted-foreground">{error.digest}</p></CardContent>}
        <CardFooter className="flex-wrap gap-3">
          <Button onClick={reset} size="lg">
            <RotateCcw aria-hidden />
            {t("tryAgain")}
          </Button>
          <ButtonLink href="/" variant="ghost" size="lg">{t("goHome")}</ButtonLink>
        </CardFooter>
      </Card>
    </section>
  );
}
