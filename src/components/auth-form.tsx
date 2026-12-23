"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel, FieldLegend, FieldSeparator, FieldSet } from "@/components/ui/field";
import { Spinner } from "@/components/ui/spinner";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { safeNext } from "@/lib/safe-next";
import { CircleAlert, ShieldCheck } from "lucide-react";

type Mode = "login" | "register";
const ROLES = ["student", "teacher", "business"] as const;

export function AuthForm({ mode }: { mode: Mode }) {
  const t = useTranslations("auth");
  const router = useRouter();
  const params = useSearchParams();
  const [role, setRole] = useState<(typeof ROLES)[number]>(
    ROLES.includes(params.get("role") as never) ? (params.get("role") as (typeof ROLES)[number]) : "student",
  );
  const errorText = (code: string | undefined) =>
    t.has(`errors.${code}`) ? t(`errors.${code}` as "errors.generic") : t("errors.generic");
  // The Google flow is full-page redirects, so it reports failures in the URL.
  const urlError = params.get("error");
  const [error, setError] = useState<string | null>(urlError && errorText(urlError));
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
    setError(errorText(data?.error));
    if (data?.issues) {
      setFieldErrors(Object.fromEntries(data.issues.map((i: { path: string; message: string }) => [i.path, i.message])));
    }
  }

  function onGoogle(e: React.MouseEvent<HTMLButtonElement>) {
    const query = new URLSearchParams({ mode });
    const next = params.get("next");
    if (next) query.set("next", next);
    if (mode === "register") {
      query.set("role", role);
      if (role === "business") {
        const company = e.currentTarget.form?.elements.namedItem("companyName") as HTMLInputElement;
        if (company.value.trim().length < 2) {
          setError(t("errors.validation_error"));
          setFieldErrors({ companyName: t("companyRequired") });
          company.focus();
          return;
        }
        query.set("companyName", company.value);
      }
    }
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- route handler that redirects off-site, not a page
    window.location.assign(`/api/auth/google?${query}`);
  }

  return (
    <Card className="mx-auto mt-10 w-full max-w-xl shadow-[0_8px_24px_-16px_oklch(0.22_0.03_262/0.25)] sm:mt-14">
      <CardHeader>
        <h1 className="text-3xl font-semibold">{mode === "login" ? t("loginTitle") : t("registerTitle")}</h1>
      </CardHeader>
      <CardContent>
        <form onSubmit={onSubmit} noValidate>
          <FieldGroup>
            {mode === "register" && (
              <>
                <FieldSet>
                  <FieldLegend variant="label">{t("role")}</FieldLegend>
                  <ToggleGroup
                    variant="outline"
                    className="w-full flex-wrap"
                    value={[role]}
                    onValueChange={([next]) => { if (next) setRole(next as typeof role); }}
                  >
                    {ROLES.map((r) => (
                      <ToggleGroupItem key={r} value={r} className="h-auto min-h-12 flex-auto whitespace-normal py-2 leading-tight">
                        {t(`roles.${r}`)}
                      </ToggleGroupItem>
                    ))}
                  </ToggleGroup>
                  {(role === "teacher" || role === "business") && (
                    <Alert role="status" className="bg-secondary/60 text-secondary-foreground">
                      <ShieldCheck aria-hidden />
                      <AlertDescription className="text-secondary-foreground">{t(`approvalNote.${role}`)}</AlertDescription>
                    </Alert>
                  )}
                </FieldSet>
                <TextField id="name" label={t("name")} error={fieldErrors.name} autoComplete="name" />
                {role === "business" && <TextField id="companyName" label={t("companyName")} error={fieldErrors.companyName} autoComplete="organization" />}
              </>
            )}
            <TextField id="email" type="email" label={t("email")} error={fieldErrors.email} autoComplete="email" />
            <TextField
              id="password"
              type="password"
              label={t("password")}
              hint={mode === "register" ? t("passwordHint") : undefined}
              error={fieldErrors.password}
              autoComplete={mode === "login" ? "current-password" : "new-password"}
            />
            {error && (
              <Alert variant="destructive" className="border-destructive/30">
                <CircleAlert aria-hidden />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}
            <Button type="submit" size="lg" disabled={pending} aria-busy={pending}>
              {pending && <Spinner aria-hidden />}
              {pending
                ? mode === "login" ? t("submittingLogin") : t("submittingRegister")
                : mode === "login" ? t("submitLogin") : t("submitRegister")}
            </Button>
            <FieldSeparator className="*:data-[slot=field-separator-content]:bg-card">{t("or")}</FieldSeparator>
            <Button type="button" variant="outline" size="lg" disabled={pending} onClick={onGoogle}>
              <GoogleLogo />
              {t("google")}
            </Button>
            <p className="text-center text-base text-muted-foreground text-pretty">
              {mode === "login" ? t("noAccount") : t("haveAccount")}{" "}
              <Link className="font-medium text-primary underline" href={mode === "login" ? "/register" : "/login"}>
                {mode === "login" ? t("submitRegister") : t("submitLogin")}
              </Link>
            </p>
          </FieldGroup>
        </form>
      </CardContent>
    </Card>
  );
}

function GoogleLogo() {
  return (
    <svg viewBox="0 0 48 48" className="size-5" aria-hidden>
      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
      <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
    </svg>
  );
}

function TextField({ id, label, hint, error, ...props }: { id: string; label: string; hint?: string; error?: string } & React.ComponentProps<"input">) {
  return (
    <Field data-invalid={!!error}>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <Input id={id} name={id} aria-invalid={!!error} required {...props} />
      {error ? <FieldError>{error}</FieldError> : hint && <FieldDescription>{hint}</FieldDescription>}
    </Field>
  );
}
