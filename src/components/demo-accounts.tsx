"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useTranslations } from "next-intl";
import { ArrowRight, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";

type Account = { id: string; name: string; labelKey: string };

/** Demo mode only: one-click sign in as a fixture user. */
export function DemoAccounts({ accounts }: { accounts: Account[] }) {
  const t = useTranslations("demo");
  const router = useRouter();
  const [busy, setBusy] = useState<string | null>(null);
  return (
    <section aria-labelledby="demo-accounts" className="mx-auto mt-6 w-full max-w-md rounded-xl border border-dashed border-primary/25 bg-background/90 p-4">
      <h2 id="demo-accounts" className="text-base font-semibold">{t("accountsTitle")}</h2>
      <p className="mt-1 mb-3 text-sm text-muted-foreground text-pretty">{t("accountsBody")}</p>
      <ul className="flex flex-col gap-2">
        {accounts.map((a) => (
          <li key={a.id}>
            <Button
              variant="outline"
              className="group h-auto min-h-11 w-full justify-between gap-3 py-2 text-left whitespace-normal"
              disabled={busy !== null}
              aria-busy={busy === a.id}
              onClick={async () => {
                setBusy(a.id);
                const res = await fetch("/api/dev/demo-login", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ id: a.id }),
                }).catch(() => null);
                setBusy(null);
                if (res?.ok) {
                  router.push("/dashboard");
                  router.refresh();
                }
              }}
            >
              <span className="flex min-w-0 flex-col gap-0.5">
                <span className="font-medium">{a.name}</span>
                <span className="text-xs font-normal text-muted-foreground">{t(`roles.${a.labelKey}` as "roles.teacher")}</span>
              </span>
              {busy === a.id ? (
                <Loader2 className="animate-spin text-muted-foreground" aria-hidden />
              ) : (
                <ArrowRight className="text-muted-foreground transition-transform group-hover:translate-x-0.5" aria-hidden />
              )}
            </Button>
          </li>
        ))}
      </ul>
    </section>
  );
}
