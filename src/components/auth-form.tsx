"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

type Mode = "login" | "register";
const ROLES = ["student", "teacher", "business"] as const;

/** Only allow same-site relative redirects. */
function safeNext(v: string | null) {
  return v && v.startsWith("/") && !v.startsWith("//") ? v : "/dashboard";
}

export function AuthForm({ mode }: { mode: Mode }) {
  const t = useTranslations("auth");
  const router = useRouter();
  const params = useSearchParams();
  const [role, setRole] = useState<(typeof ROLES)[number]>(
    ROLES.includes(params.get("role") as never) ? (params.get("role") as (typeof ROLES)[number]) : "student",
  );
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [pending, setPending] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setPending(true);
    setError(null);
    setFieldErrors({});
    const body = Object.fromEntries(new FormData(e.currentTarget));
    const res = await fetch(`/api/auth/${mode}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(mode === "register" ? { ...body, role } : body),
    }).catch(() => null);
    setPending(false);
    if (res?.ok) {
      router.push(safeNext(params.get("next")));
      router.refresh();
      return;
    }
    const data = await res?.json().catch(() => null);
    const code = data?.error as string | undefined;
    setError(t.has(`errors.${code}`) ? t(`errors.${code}` as "errors.generic") : t("errors.generic"));
    if (data?.issues) {
      setFieldErrors(Object.fromEntries(data.issues.map((i: { path: string; message: string }) => [i.path, i.message])));
    }
  }

  return (
    <Card className="mx-auto mt-12 w-full max-w-md">
      <CardHeader>
        <CardTitle className="text-xl">{mode === "login" ? t("loginTitle") : t("registerTitle")}</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={onSubmit} className="flex flex-col gap-4" noValidate>
          {mode === "register" && (
            <>
              <fieldset className="flex flex-col gap-2">
                <legend className="mb-2 text-sm font-medium">{t("role")}</legend>
                <div className="grid grid-cols-3 gap-2">
                  {ROLES.map((r) => (
                    <Button key={r} type="button" className="h-auto min-h-8 whitespace-normal py-1.5 leading-tight" variant={role === r ? "default" : "outline"} onClick={() => setRole(r)} aria-pressed={role === r}>
                      {t(`roles.${r}`)}
                    </Button>
                  ))}
                </div>
              </fieldset>
              <Field id="name" label={t("name")} error={fieldErrors.name} autoComplete="name" />
              {role === "business" && <Field id="companyName" label={t("companyName")} error={fieldErrors.companyName} autoComplete="organization" />}
            </>
          )}
          <Field id="email" type="email" label={t("email")} error={fieldErrors.email} autoComplete="email" />
          <Field
            id="password"
            type="password"
            label={t("password")}
            hint={mode === "register" ? t("passwordHint") : undefined}
            error={fieldErrors.password}
            autoComplete={mode === "login" ? "current-password" : "new-password"}
          />
          {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
          <Button type="submit" disabled={pending}>{mode === "login" ? t("submitLogin") : t("submitRegister")}</Button>
          <p className="text-center text-sm text-muted-foreground">
            {mode === "login" ? t("noAccount") : t("haveAccount")}{" "}
            <Link className="underline" href={mode === "login" ? "/register" : "/login"}>
              {mode === "login" ? t("submitRegister") : t("submitLogin")}
            </Link>
          </p>
        </form>
      </CardContent>
    </Card>
  );
}

function Field({ id, label, hint, error, ...props }: { id: string; label: string; hint?: string; error?: string } & React.ComponentProps<"input">) {
  return (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor={id}>{label}</Label>
      <Input id={id} name={id} aria-invalid={!!error} required {...props} />
      {(error || hint) && <p className={error ? "text-xs text-destructive" : "text-xs text-muted-foreground"}>{error ?? hint}</p>}
    </div>
  );
}
