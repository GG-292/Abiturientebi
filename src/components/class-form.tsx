"use client";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { NativeSelect } from "@/components/ui/native-select";
import { CITIES, LEVELS, SUBJECTS, WEEKDAYS, type Weekday } from "@/lib/catalog";
import type { ClassInput } from "@/lib/validation";
import type { ActionResult } from "@/app/dashboard/teacher/classes/actions";

type Slot = { day: Weekday; start: string; end: string };
type Topic = { id?: string; title: string; done: boolean };

export type ClassFormValues = Omit<ClassInput, "slots" | "topics" | "capacity" | "pricePerMonth"> & {
  slots: Slot[];
  topics: Topic[];
  capacity: number;
  pricePerMonth: number;
};

const EMPTY: ClassFormValues = {
  title: "",
  subject: "math",
  targetLevel: "abiturient",
  description: "",
  format: "online",
  city: "",
  address: "",
  meetingInfo: "",
  startDate: "",
  endDate: "",
  slots: [{ day: "mon", start: "18:00", end: "19:30" }],
  capacity: 10,
  pricePerMonth: 0,
  topics: [],
};

export function ClassForm({
  initial,
  action,
}: {
  initial?: ClassFormValues;
  action: (input: ClassInput) => Promise<ActionResult>;
}) {
  const t = useTranslations("classForm");
  const cat = useTranslations("catalog");
  const router = useRouter();
  const [v, setV] = useState<ClassFormValues>(initial ?? EMPTY);
  const [newTopic, setNewTopic] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  const set = <K extends keyof ClassFormValues>(k: K, val: ClassFormValues[K]) => setV((p) => ({ ...p, [k]: val }));
  // Server sends message codes; unknown codes fall back to a generic translated message.
  const err = (path: string) =>
    errors[path] ? (t.has(`errors.${errors[path]}`) ? t(`errors.${errors[path]}` as "errors.generic") : t("errors.invalid")) : undefined;

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrors({});
    setFormError(null);
    start(async () => {
      const res = await action(v);
      if (res.ok) {
        router.push("/dashboard/teacher");
        router.refresh();
        return;
      }
      setFormError(t.has(`errors.${res.error}`) ? t(`errors.${res.error}` as "errors.generic") : t("errors.generic"));
      setErrors(Object.fromEntries((res.issues ?? []).map((i) => [i.path, i.message])));
    });
  }

  function addTopic() {
    const title = newTopic.trim();
    if (!title) return;
    set("topics", [...v.topics, { title, done: false }]);
    setNewTopic("");
  }

  const moveTopic = (i: number, dir: -1 | 1) => {
    const j = i + dir;
    if (j < 0 || j >= v.topics.length) return;
    const next = [...v.topics];
    [next[i], next[j]] = [next[j], next[i]];
    set("topics", next);
  };

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-8" noValidate>
      <Section title={t("sections.basics")}>
        <Field id="title" label={t("title")} error={err("title")}>
          <Input id="title" value={v.title} onChange={(e) => set("title", e.target.value)} aria-invalid={!!err("title")} required />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field id="subject" label={t("subject")} error={err("subject")}>
            <NativeSelect id="subject" value={v.subject} onChange={(e) => set("subject", e.target.value as ClassFormValues["subject"])}>
              {SUBJECTS.map((s) => <option key={s} value={s}>{cat(`subjects.${s}`)}</option>)}
            </NativeSelect>
          </Field>
          <Field id="targetLevel" label={t("targetLevel")} error={err("targetLevel")}>
            <NativeSelect id="targetLevel" value={v.targetLevel} onChange={(e) => set("targetLevel", e.target.value as ClassFormValues["targetLevel"])}>
              {LEVELS.map((l) => <option key={l} value={l}>{cat(`levels.${l}`)}</option>)}
            </NativeSelect>
          </Field>
        </div>
        <Field id="description" label={t("description")} error={err("description")}>
          <Textarea id="description" rows={4} value={v.description} onChange={(e) => set("description", e.target.value)} />
        </Field>
      </Section>

      <Section title={t("sections.where")}>
        <fieldset className="flex gap-2">
          <legend className="sr-only">{t("format")}</legend>
          {(["online", "offline"] as const).map((f) => (
            <Button key={f} type="button" variant={v.format === f ? "default" : "outline"} aria-pressed={v.format === f} onClick={() => set("format", f)}>
              {cat(`formats.${f}`)}
            </Button>
          ))}
        </fieldset>
        {v.format === "offline" ? (
          <div className="grid gap-4 sm:grid-cols-2">
            <Field id="city" label={t("city")} error={err("city")}>
              <Input id="city" list="city-list" value={v.city} onChange={(e) => set("city", e.target.value)} aria-invalid={!!err("city")} />
              <datalist id="city-list">{CITIES.map((c) => <option key={c} value={c} />)}</datalist>
            </Field>
            <Field id="address" label={t("address")} hint={t("privateHint")} error={err("address")}>
              <Input id="address" value={v.address} onChange={(e) => set("address", e.target.value)} />
            </Field>
          </div>
        ) : (
          <Field id="meetingInfo" label={t("meetingInfo")} hint={t("privateHint")} error={err("meetingInfo")}>
            <Input id="meetingInfo" placeholder="https://meet.google.com/…" value={v.meetingInfo} onChange={(e) => set("meetingInfo", e.target.value)} />
          </Field>
        )}
      </Section>

      <Section title={t("sections.schedule")}>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field id="startDate" label={t("startDate")} error={err("startDate")}>
            <Input id="startDate" type="date" value={v.startDate} onChange={(e) => set("startDate", e.target.value)} aria-invalid={!!err("startDate")} />
          </Field>
          <Field id="endDate" label={t("endDate")} error={err("endDate")}>
            <Input id="endDate" type="date" min={v.startDate || undefined} value={v.endDate} onChange={(e) => set("endDate", e.target.value)} aria-invalid={!!err("endDate")} />
          </Field>
        </div>
        <div className="flex flex-col gap-2">
          <Label>{t("slots")}</Label>
          {v.slots.map((s, i) => (
            <div key={i} className="flex flex-wrap items-center gap-2">
              <NativeSelect
                aria-label={t("day")}
                className="w-36"
                value={s.day}
                onChange={(e) => set("slots", v.slots.map((x, j) => (j === i ? { ...x, day: e.target.value as Weekday } : x)))}
              >
                {WEEKDAYS.map((d) => <option key={d} value={d}>{cat(`days.${d}`)}</option>)}
              </NativeSelect>
              <Input aria-label={t("from")} type="time" className="w-28" value={s.start} onChange={(e) => set("slots", v.slots.map((x, j) => (j === i ? { ...x, start: e.target.value } : x)))} />
              <span aria-hidden>–</span>
              <Input aria-label={t("to")} type="time" className="w-28" value={s.end} aria-invalid={!!err(`slots.${i}.end`)} onChange={(e) => set("slots", v.slots.map((x, j) => (j === i ? { ...x, end: e.target.value } : x)))} />
              <Button type="button" variant="ghost" size="sm" disabled={v.slots.length === 1} onClick={() => set("slots", v.slots.filter((_, j) => j !== i))}>
                {t("remove")}
              </Button>
              {err(`slots.${i}.end`) && <p className="w-full text-xs text-destructive">{err(`slots.${i}.end`)}</p>}
            </div>
          ))}
          {err("slots") && <p className="text-xs text-destructive">{err("slots")}</p>}
          <Button type="button" variant="outline" size="sm" className="self-start" onClick={() => set("slots", [...v.slots, { day: "mon", start: "18:00", end: "19:30" }])}>
            {t("addSlot")}
          </Button>
        </div>
      </Section>

      <Section title={t("sections.seats")}>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field id="capacity" label={t("capacity")} error={err("capacity")}>
            <Input id="capacity" type="number" min={1} value={v.capacity} onChange={(e) => set("capacity", Number(e.target.value))} aria-invalid={!!err("capacity")} />
          </Field>
          <Field id="pricePerMonth" label={t("price")} hint={t("priceHint")} error={err("pricePerMonth")}>
            <Input id="pricePerMonth" type="number" min={0} value={v.pricePerMonth} onChange={(e) => set("pricePerMonth", Number(e.target.value))} />
          </Field>
        </div>
      </Section>

      <Section title={t("sections.syllabus")}>
        <ol className="flex flex-col gap-2">
          {v.topics.map((tp, i) => (
            <li key={tp.id ?? `new-${i}`} className="flex items-center gap-2">
              <span className="w-6 text-right text-sm text-muted-foreground tabular-nums">{i + 1}.</span>
              <Input
                aria-label={t("topic")}
                value={tp.title}
                onChange={(e) => set("topics", v.topics.map((x, j) => (j === i ? { ...x, title: e.target.value } : x)))}
              />
              <Button type="button" variant="ghost" size="icon-sm" aria-label={t("moveUp")} disabled={i === 0} onClick={() => moveTopic(i, -1)}>↑</Button>
              <Button type="button" variant="ghost" size="icon-sm" aria-label={t("moveDown")} disabled={i === v.topics.length - 1} onClick={() => moveTopic(i, 1)}>↓</Button>
              <Button type="button" variant="ghost" size="sm" onClick={() => set("topics", v.topics.filter((_, j) => j !== i))}>{t("remove")}</Button>
            </li>
          ))}
        </ol>
        <div className="flex gap-2">
          <Input
            aria-label={t("newTopic")}
            placeholder={t("newTopic")}
            value={newTopic}
            onChange={(e) => setNewTopic(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addTopic(); } }}
          />
          <Button type="button" variant="outline" onClick={addTopic}>{t("addTopic")}</Button>
        </div>
      </Section>

      {formError && <p role="alert" className="text-sm text-destructive">{formError}</p>}
      <div className="flex gap-2">
        <Button type="submit" size="lg" disabled={pending}>{initial ? t("save") : t("create")}</Button>
        <Button type="button" size="lg" variant="ghost" onClick={() => router.back()}>{t("cancel")}</Button>
      </div>
    </form>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-4">
      <h2 className="text-base font-semibold">{title}</h2>
      {children}
    </section>
  );
}

function Field({ id, label, hint, error, children }: { id: string; label: string; hint?: string; error?: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor={id}>{label}</Label>
      {children}
      {(error || hint) && <p className={error ? "text-xs text-destructive" : "text-xs text-muted-foreground"}>{error ?? hint}</p>}
    </div>
  );
}
