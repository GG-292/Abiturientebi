"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";

type Account = { id: string; name: string; labelKey: string };

/** Demo mode only: one-click sign in as a fixture user. */
export function DemoAccounts({ accounts }: { accounts: Account[] }) {
  const t = useTranslations("demo");
  const router = useRouter();
  const [busy, setBusy] = useState<string | null>(null);
  return (
    <section className="mx-auto mt-6 w-full max-w-md rounded-lg border border-dashed p-4">
      <h2 className="text-sm font-semibold">{t("accountsTitle")}</h2>
      <p className="mb-3 text-xs text-muted-foreground">{t("accountsBody")}</p>
      <div className="flex flex-col gap-2">
        {accounts.map((a) => (
          <Button
            key={a.id}
            variant="outline"
            className="h-auto justify-between gap-3 py-2"
            disabled={busy !== null}
            onClick={async () => {
              setBusy(a.id);
              const res = await fetch("/api/dev/demo-login", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ id: a.id }),
              });
              setBusy(null);
              if (res.ok) {
                router.push("/dashboard");
                router.refresh();
              }
            }}
          >
            <span>{a.name}</span>
            <span className="text-xs text-muted-foreground">{t(`roles.${a.labelKey}` as "roles.teacher")}</span>
          </Button>
        ))}
      </div>
    </section>
  );
}
