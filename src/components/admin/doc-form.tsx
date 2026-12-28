"use client";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { CircleAlert } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { ButtonLink } from "@/components/ui/button-link";
import { Checkbox } from "@/components/ui/checkbox";
import { Field as FieldRoot, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { createDoc, updateDoc, type AdminResult } from "@/app/admin/actions";
import { PASSWORD_FIELD, type Field, type FormValues } from "@/lib/admin/fields";

/** ISO string -> value for <input type="datetime-local">, in the browser's time zone. */
function toLocalInput(iso: string) {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

const WIDE = new Set(["text", "json"]);

/** Create or edit one document of any admin collection. Controls come from the field descriptors. */
export function DocForm({
  collection,
  fields,
  initial,
  mode,
  id,
  isUsers,
}: {
  collection: string;
  fields: Field[];
  initial: FormValues;
  mode: "create" | "edit";
  id?: string;
  isUsers: boolean;
}) {
  const t = useTranslations("admin");
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [values, setValues] = useState<FormValues>(() => {
    const v: FormValues = { ...initial };
    for (const f of fields) if (f.kind === "date") v[f.name] = toLocalInput(String(initial[f.name] ?? ""));
    if (isUsers) v[PASSWORD_FIELD] = "";
    return v;
  });
  const [result, setResult] = useState<Extract<AdminResult, { ok: false }> | null>(null);

  const set = (name: string, value: string | boolean) => setValues((v) => ({ ...v, [name]: value }));
  const errorText = (code: string) => (t.has(`errors.${code}`) ? t(`errors.${code}` as "errors.required") : code);
  const err = (name: string) => {
    const code = result?.fields?.[name];
    return code ? errorText(code) : undefined;
  };

  const shown = fields.filter((f) => !(f.readOnly && mode === "create"));

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const out: FormValues = {};
    for (const f of fields) {
      if (f.readOnly) continue;
      const v = values[f.name];
      out[f.name] = f.kind === "date" && typeof v === "string" && v ? new Date(v).toISOString() : (v ?? "");
    }
    if (isUsers) out[PASSWORD_FIELD] = values[PASSWORD_FIELD] ?? "";
    startTransition(async () => {
      const res = mode === "create" ? await createDoc(collection, out) : await updateDoc(collection, id!, out);
      if (res.ok) {
        router.push(`/admin/${collection}/${res.id}`);
        router.refresh();
      } else {
        setResult(res);
      }
    });
  }

  const control = (f: Field) => {
    const fid = `f-${f.name}`;
    const invalid = !!err(f.name);
    const str = typeof values[f.name] === "string" ? (values[f.name] as string) : "";
    if (f.readOnly) return <Input id={fid} value={str} disabled className="font-mono" />;
    switch (f.kind) {
      case "text":
        return <Textarea id={fid} rows={4} value={str} onChange={(e) => set(f.name, e.target.value)} aria-invalid={invalid} required={f.required} />;
      case "json":
        return <Textarea id={fid} rows={6} className="font-mono text-sm" spellCheck={false} value={str} onChange={(e) => set(f.name, e.target.value)} aria-invalid={invalid} />;
      case "number":
        return <Input id={fid} type="number" step="any" value={str} onChange={(e) => set(f.name, e.target.value)} aria-invalid={invalid} required={f.required} />;
      case "date":
        return <Input id={fid} type="datetime-local" value={str} onChange={(e) => set(f.name, e.target.value)} aria-invalid={invalid} required={f.required} />;
      case "objectId":
        return (
          <Input id={fid} className="font-mono" placeholder={t("list.idPlaceholder")} spellCheck={false} autoComplete="off" value={str} onChange={(e) => set(f.name, e.target.value)} aria-invalid={invalid} required={f.required} />
        );
      case "enum":
        return (
          <NativeSelect id={fid} className="w-full" value={str} onChange={(e) => set(f.name, e.target.value)} aria-invalid={invalid} required={f.required}>
            {(!f.required || !str) && <NativeSelectOption value="">—</NativeSelectOption>}
            {f.options!.map((o) => (
              <NativeSelectOption key={o} value={o}>{o}</NativeSelectOption>
            ))}
          </NativeSelect>
        );
      default:
        return <Input id={fid} value={str} onChange={(e) => set(f.name, e.target.value)} aria-invalid={invalid} required={f.required} />;
    }
  };

  const hint = (f: Field) =>
    f.readOnly ? t("doc.readOnly") : f.kind === "date" ? t("doc.dateHint") : f.kind === "list" ? t("doc.listHint") : f.kind === "json" ? t("doc.jsonHint") : null;

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-8" noValidate>
      {result && (
        <Alert variant="destructive" role="alert">
          <CircleAlert aria-hidden />
          <AlertDescription>{errorText(result.error)}</AlertDescription>
        </Alert>
      )}

      <FieldGroup className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {shown.map((f) =>
          f.kind === "boolean" ? (
            <FieldRoot key={f.name} orientation="horizontal" data-invalid={!!err(f.name)} className="items-center self-end md:min-h-12">
              <Checkbox id={`f-${f.name}`} checked={values[f.name] === true} onCheckedChange={(c) => set(f.name, c === true)} aria-invalid={!!err(f.name)} />
              <FieldLabel htmlFor={`f-${f.name}`} className="font-mono">{f.name}</FieldLabel>
              {err(f.name) && <FieldError>{err(f.name)}</FieldError>}
            </FieldRoot>
          ) : (
            <FieldRoot key={f.name} data-invalid={!!err(f.name)} className={cn(WIDE.has(f.kind) && "md:col-span-2")}>
              <FieldLabel htmlFor={`f-${f.name}`} className="font-mono">
                {f.name}
                {f.required && !f.readOnly && (
                  <>
                    <span aria-hidden className="text-destructive">*</span>
                    <span className="sr-only">{t("doc.required")}</span>
                  </>
                )}
              </FieldLabel>
              {control(f)}
              {hint(f) && <FieldDescription>{hint(f)}</FieldDescription>}
              {err(f.name) && <FieldError>{err(f.name)}</FieldError>}
            </FieldRoot>
          ),
        )}

        {isUsers && (
          <FieldRoot data-invalid={!!err(PASSWORD_FIELD)}>
            <FieldLabel htmlFor="f-password">{t("doc.password")}</FieldLabel>
            <Input
              id="f-password"
              type="password"
              autoComplete="new-password"
              value={typeof values[PASSWORD_FIELD] === "string" ? (values[PASSWORD_FIELD] as string) : ""}
              onChange={(e) => set(PASSWORD_FIELD, e.target.value)}
              aria-invalid={!!err(PASSWORD_FIELD)}
            />
            <FieldDescription>{mode === "create" ? t("doc.passwordNewHint") : t("doc.passwordEditHint")}</FieldDescription>
            {err(PASSWORD_FIELD) && <FieldError>{err(PASSWORD_FIELD)}</FieldError>}
          </FieldRoot>
        )}
      </FieldGroup>

      <div className="flex flex-wrap gap-3">
        <Button type="submit" size="lg" disabled={pending}>
          {pending && <Spinner aria-hidden />}
          {pending ? t("doc.saving") : mode === "create" ? t("doc.create") : t("doc.save")}
        </Button>
        <ButtonLink variant="outline" size="lg" href={mode === "edit" ? `/admin/${collection}/${id}` : `/admin/${collection}`}>
          {t("doc.cancel")}
        </ButtonLink>
      </div>
    </form>
  );
}
