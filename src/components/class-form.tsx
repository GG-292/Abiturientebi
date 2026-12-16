"use client";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { NativeSelect } from "@/components/ui/native-select";
import { ArrowDown, ArrowUp, Loader2, Plus, X } from "lucide-react";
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
    <form onSubmit={onSubmit} className="flex flex-col gap-5" noValidate>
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
        <fieldset className="grid grid-cols-2 gap-2 sm:flex">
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
          <ul className="flex flex-col gap-2">
          {v.slots.map((s, i) => (
            <li key={i} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 rounded-lg border bg-background p-2 sm:flex sm:flex-wrap sm:border-0 sm:bg-transparent sm:p-0">
              <NativeSelect
                aria-label={t("day")}
                className="h-9 sm:w-36"
                value={s.day}
                onChange={(e) => set("slots", v.slots.map((x, j) => (j === i ? { ...x, day: e.target.value as Weekday } : x)))}
              >
                {WEEKDAYS.map((d) => <option key={d} value={d}>{cat(`days.${d}`)}</option>)}
              </NativeSelect>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="size-9 text-muted-foreground sm:order-last"
                aria-label={`${t("remove")}: ${cat(`days.${s.day}`)} ${s.start}–${s.end}`}
                title={t("remove")}
                disabled={v.slots.length === 1}
                onClick={() => set("slots", v.slots.filter((_, j) => j !== i))}
              >
                <X aria-hidden />
              </Button>
              <div className="col-span-2 flex items-center gap-2">
                <TimeSelect
                  label={t("from")}
                  hourLabel={t("hour")}
                  minuteLabel={t("minute")}
                  value={s.start}
                  onChange={(val) => set("slots", v.slots.map((x, j) => (j === i ? { ...x, start: val } : x)))}
                />
                <span aria-hidden className="text-muted-foreground">–</span>
                <TimeSelect
                  label={t("to")}
                  hourLabel={t("hour")}
                  minuteLabel={t("minute")}
                  value={s.end}
                  invalid={!!err(`slots.${i}.end`)}
                  onChange={(val) => set("slots", v.slots.map((x, j) => (j === i ? { ...x, end: val } : x)))}
                />
              </div>
              {err(`slots.${i}.end`) && <p className="col-span-2 w-full text-xs text-destructive">{err(`slots.${i}.end`)}</p>}
            </li>
          ))}
          </ul>
          {err("slots") && <p className="text-xs text-destructive">{err("slots")}</p>}
          <Button type="button" variant="outline" size="sm" className="h-8 self-start" onClick={() => set("slots", [...v.slots, { day: "mon", start: "18:00", end: "19:30" }])}>
            <Plus aria-hidden />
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
            <li key={tp.id ?? `new-${i}`} className="flex items-center gap-1.5">
              <span className="w-6 shrink-0 text-right text-sm text-muted-foreground tabular-nums">{i + 1}.</span>
              <Input
                aria-label={t("topic")}
                value={tp.title}
                onChange={(e) => set("topics", v.topics.map((x, j) => (j === i ? { ...x, title: e.target.value } : x)))}
              />
              <Button type="button" variant="ghost" size="icon" className="size-8 shrink-0" aria-label={t("moveUp")} title={t("moveUp")} disabled={i === 0} onClick={() => moveTopic(i, -1)}>
                <ArrowUp aria-hidden />
              </Button>
              <Button type="button" variant="ghost" size="icon" className="size-8 shrink-0" aria-label={t("moveDown")} title={t("moveDown")} disabled={i === v.topics.length - 1} onClick={() => moveTopic(i, 1)}>
                <ArrowDown aria-hidden />
              </Button>
              <Button type="button" variant="ghost" size="icon" className="size-8 shrink-0 text-muted-foreground hover:text-destructive" aria-label={`${t("remove")}: ${tp.title}`} title={t("remove")} onClick={() => set("topics", v.topics.filter((_, j) => j !== i))}>
                <X aria-hidden />
              </Button>
            </li>
          ))}
        </ol>
        <div className="flex flex-wrap gap-2 sm:flex-nowrap">
          <Input
            className="min-w-0 flex-1 basis-48"
            aria-label={t("newTopic")}
            placeholder={t("newTopic")}
            value={newTopic}
            onChange={(e) => setNewTopic(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addTopic(); } }}
          />
          <Button type="button" variant="outline" className="shrink-0" onClick={addTopic}>
            <Plus aria-hidden />
            {t("addTopic")}
          </Button>
        </div>
      </Section>

      {formError && <p role="alert" className="text-sm text-destructive">{formError}</p>}
      <div className="sticky bottom-0 -mx-4 flex gap-2 border-t bg-background/95 px-4 py-3 backdrop-blur-sm sm:static sm:mx-0 sm:border-0 sm:bg-transparent sm:px-0 sm:py-0">
        <Button type="submit" size="lg" className="h-10 px-4" disabled={pending} aria-busy={pending}>
          {pending && <Loader2 className="animate-spin" aria-hidden />}
          {pending ? (initial ? t("saving") : t("creating")) : initial ? t("save") : t("create")}
        </Button>
        <Button type="button" size="lg" variant="ghost" className="h-10" onClick={() => router.back()}>{t("cancel")}</Button>
      </div>
    </form>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-4 rounded-xl border bg-card p-4 sm:p-6">
      <h2 className="text-lg font-semibold">{title}</h2>
      {children}
    </section>
  );
}

const HOURS = Array.from({ length: 16 }, (_, i) => String(i + 7).padStart(2, "0")); // 07–22
const MINUTES = ["00", "15", "30", "45"];

/** 24-hour time picker that keeps the "HH:MM" string the server expects. */
function TimeSelect({
  label,
  hourLabel,
  minuteLabel,
  value,
  invalid,
  onChange,
}: {
  label: string;
  hourLabel: string;
  minuteLabel: string;
  value: string;
  invalid?: boolean;
  onChange: (value: string) => void;
}) {
  const [h = "18", m = "00"] = value.split(":");
  // Keep values saved earlier that fall outside the offered steps selectable.
  const hours = HOURS.includes(h) ? HOURS : [...HOURS, h].sort();
  const minutes = MINUTES.includes(m) ? MINUTES : [...MINUTES, m].sort();
  return (
    <div role="group" aria-label={label} className="flex items-center gap-1">
      <NativeSelect
        aria-label={`${label}, ${hourLabel}`}
        className="h-9 w-auto tabular-nums"
        value={h}
        aria-invalid={invalid}
        onChange={(e) => onChange(`${e.target.value}:${m}`)}
      >
        {hours.map((x) => <option key={x} value={x}>{x}</option>)}
      </NativeSelect>
      <span aria-hidden className="font-medium text-muted-foreground">:</span>
      <NativeSelect
        aria-label={`${label}, ${minuteLabel}`}
        className="h-9 w-auto tabular-nums"
        value={m}
        aria-invalid={invalid}
        onChange={(e) => onChange(`${h}:${e.target.value}`)}
      >
        {minutes.map((x) => <option key={x} value={x}>{x}</option>)}
      </NativeSelect>
    </div>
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
