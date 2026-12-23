"use client";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Field as FieldRoot, FieldDescription, FieldError, FieldGroup, FieldLabel, FieldLegend, FieldSet } from "@/components/ui/field";
import { Spinner } from "@/components/ui/spinner";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { CityCombobox } from "@/components/city-combobox";
import { DatePicker } from "@/components/date-picker";
import { OptionSelect } from "@/components/option-select";
import { ArrowDown, ArrowUp, CircleAlert, Plus, X } from "lucide-react";
import { FORMATS, LEVELS, SUBJECTS, WEEKDAYS, type Weekday } from "@/lib/catalog";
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
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          <Field id="subject" label={t("subject")} error={err("subject")}>
            <OptionSelect id="subject" value={v.subject} onValueChange={(x) => set("subject", x)} options={SUBJECTS.map((x) => ({ value: x, label: cat(`subjects.${x}`) }))} />
          </Field>
          <Field id="targetLevel" label={t("targetLevel")} error={err("targetLevel")}>
            <OptionSelect id="targetLevel" value={v.targetLevel} onValueChange={(x) => set("targetLevel", x)} options={LEVELS.map((x) => ({ value: x, label: cat(`levels.${x}`) }))} />
          </Field>
        </div>
        <Field id="description" label={t("description")} error={err("description")}>
          <Textarea id="description" rows={4} value={v.description} onChange={(e) => set("description", e.target.value)} />
        </Field>
      </Section>

      <Section title={t("sections.where")}>
        <FieldSet>
          <FieldLegend className="sr-only">{t("format")}</FieldLegend>
          <ToggleGroup
            variant="outline"
            className="grid w-full grid-cols-2 sm:flex sm:w-fit"
            value={[v.format]}
            onValueChange={([next]) => { if (next) set("format", next as ClassFormValues["format"]); }}
          >
            {FORMATS.map((f) => <ToggleGroupItem key={f} value={f} className="sm:min-w-36">{cat(`formats.${f}`)}</ToggleGroupItem>)}
          </ToggleGroup>
        </FieldSet>
        {v.format === "offline" ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <Field id="city" label={t("city")} error={err("city")}>
              <CityCombobox id="city" value={v.city ?? ""} onChange={(x) => set("city", x)} aria-invalid={!!err("city")} />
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
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          <Field id="startDate" label={t("startDate")} error={err("startDate")}>
            <DatePicker id="startDate" label={t("startDate")} placeholder={t("pickDate")} value={v.startDate} onChange={(x) => set("startDate", x)} aria-invalid={!!err("startDate")} />
          </Field>
          <Field id="endDate" label={t("endDate")} error={err("endDate")}>
            <DatePicker id="endDate" label={t("endDate")} placeholder={t("pickDate")} min={v.startDate || undefined} value={v.endDate} onChange={(x) => set("endDate", x)} aria-invalid={!!err("endDate")} />
          </Field>
        </div>
        <FieldSet className="gap-3">
          <FieldLegend variant="label">{t("slots")}</FieldLegend>
          <ul className="flex flex-col gap-3">
          {v.slots.map((s, i) => (
            <li key={i} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-xl border bg-muted/40 p-4 sm:flex sm:flex-wrap">
              <OptionSelect
                aria-label={t("day")}
                className="sm:w-48"
                value={s.day}
                onValueChange={(day) => set("slots", v.slots.map((x, j) => (j === i ? { ...x, day } : x)))}
                options={WEEKDAYS.map((d) => ({ value: d, label: cat(`days.${d}`) }))}
              />
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="text-muted-foreground sm:order-last sm:ml-auto"
                aria-label={`${t("remove")}: ${cat(`days.${s.day}`)} ${s.start}–${s.end}`}
                title={t("remove")}
                disabled={v.slots.length === 1}
                onClick={() => set("slots", v.slots.filter((_, j) => j !== i))}
              >
                <X aria-hidden />
              </Button>
              <div className="col-span-2 flex flex-wrap items-center gap-2">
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
              {err(`slots.${i}.end`) && <FieldError className="order-last col-span-2 w-full">{err(`slots.${i}.end`)}</FieldError>}
            </li>
          ))}
          </ul>
          {err("slots") && <FieldError>{err("slots")}</FieldError>}
          <Button type="button" variant="outline" className="self-start" onClick={() => set("slots", [...v.slots, { day: "mon", start: "18:00", end: "19:30" }])}>
            <Plus aria-hidden />
            {t("addSlot")}
          </Button>
        </FieldSet>
      </Section>

      <Section title={t("sections.seats")}>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          <Field id="capacity" label={t("capacity")} error={err("capacity")}>
            <Input id="capacity" type="number" min={1} value={v.capacity} onChange={(e) => set("capacity", Number(e.target.value))} aria-invalid={!!err("capacity")} />
          </Field>
          <Field id="pricePerMonth" label={t("price")} hint={t("priceHint")} error={err("pricePerMonth")}>
            <Input id="pricePerMonth" type="number" min={0} value={v.pricePerMonth} onChange={(e) => set("pricePerMonth", Number(e.target.value))} />
          </Field>
        </div>
      </Section>

      <Section title={t("sections.syllabus")}>
        <ol className="flex flex-col gap-3">
          {v.topics.map((tp, i) => (
            <li key={tp.id ?? `new-${i}`} className="flex flex-wrap items-center justify-end gap-1 sm:flex-nowrap">
              <span className="w-8 shrink-0 text-base text-muted-foreground tabular-nums">{i + 1}.</span>
              <Input
                aria-label={t("topic")}
                className="w-0 flex-1 max-sm:basis-[calc(100%-3rem)]"
                value={tp.title}
                onChange={(e) => set("topics", v.topics.map((x, j) => (j === i ? { ...x, title: e.target.value } : x)))}
              />
              <Button type="button" variant="ghost" size="icon" aria-label={t("moveUp")} title={t("moveUp")} disabled={i === 0} onClick={() => moveTopic(i, -1)}>
                <ArrowUp aria-hidden />
              </Button>
              <Button type="button" variant="ghost" size="icon" aria-label={t("moveDown")} title={t("moveDown")} disabled={i === v.topics.length - 1} onClick={() => moveTopic(i, 1)}>
                <ArrowDown aria-hidden />
              </Button>
              <Button type="button" variant="ghost" size="icon" className="text-muted-foreground hover:text-destructive" aria-label={`${t("remove")}: ${tp.title}`} title={t("remove")} onClick={() => set("topics", v.topics.filter((_, j) => j !== i))}>
                <X aria-hidden />
              </Button>
            </li>
          ))}
        </ol>
        <div className="flex flex-wrap gap-3 sm:flex-nowrap">
          <Input
            className="min-w-0 flex-1 basis-48"
            aria-label={t("newTopic")}
            placeholder={t("newTopic")}
            value={newTopic}
            onChange={(e) => setNewTopic(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addTopic(); } }}
          />
          <Button type="button" variant="outline" className="h-12" onClick={addTopic}>
            <Plus aria-hidden />
            {t("addTopic")}
          </Button>
        </div>
      </Section>

      {formError && (
        <Alert variant="destructive" className="border-destructive/30">
          <CircleAlert aria-hidden />
          <AlertDescription>{formError}</AlertDescription>
        </Alert>
      )}
      <div className="sticky bottom-0 -mx-4 flex gap-3 border-t bg-background/95 px-4 py-3 backdrop-blur-sm sm:static sm:mx-0 sm:border-0 sm:bg-transparent sm:px-0 sm:py-0">
        <Button type="submit" size="lg" disabled={pending} aria-busy={pending}>
          {pending && <Spinner aria-hidden />}
          {pending ? (initial ? t("saving") : t("creating")) : initial ? t("save") : t("create")}
        </Button>
        <Button type="button" size="lg" variant="ghost" onClick={() => router.back()}>{t("cancel")}</Button>
      </div>
    </form>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <Card role="group" aria-label={title}>
      <CardHeader><h2 className="text-xl font-semibold">{title}</h2></CardHeader>
      <CardContent><FieldGroup>{children}</FieldGroup></CardContent>
    </Card>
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
      <OptionSelect
        aria-label={`${label}, ${hourLabel}`}
        className="w-22 tabular-nums"
        value={h}
        aria-invalid={invalid}
        onValueChange={(x) => onChange(`${x}:${m}`)}
        options={hours.map((x) => ({ value: x, label: x }))}
      />
      <span aria-hidden className="font-medium text-muted-foreground">:</span>
      <OptionSelect
        aria-label={`${label}, ${minuteLabel}`}
        className="w-22 tabular-nums"
        value={m}
        aria-invalid={invalid}
        onValueChange={(x) => onChange(`${h}:${x}`)}
        options={minutes.map((x) => ({ value: x, label: x }))}
      />
    </div>
  );
}

function Field({ id, label, hint, error, children }: { id: string; label: string; hint?: string; error?: string; children: React.ReactNode }) {
  return (
    <FieldRoot data-invalid={!!error}>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      {children}
      {error ? <FieldError>{error}</FieldError> : hint && <FieldDescription>{hint}</FieldDescription>}
    </FieldRoot>
  );
}
