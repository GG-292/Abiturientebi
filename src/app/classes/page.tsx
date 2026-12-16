import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { Check, ChevronDown, ChevronLeft, ChevronRight, Search, SlidersHorizontal, X } from "lucide-react";
import { classSearchSchema, type ClassSort } from "@/lib/validation";
import { searchClasses } from "@/lib/classes";
import { CITIES, LEVELS, SUBJECTS } from "@/lib/catalog";
import { ClassCard } from "@/components/class-card";
import { cityLabel } from "@/components/classes/labels";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NativeSelect } from "@/components/ui/native-select";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type FilterKey = "q" | "subject" | "level" | "format" | "city" | "sort" | "page";

const chip =
  "inline-flex h-8 items-center gap-1.5 rounded-full border px-3 text-sm whitespace-nowrap transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2";
const chipOn = "border-primary bg-secondary text-secondary-foreground hover:bg-secondary";

export default async function ClassesPage({ searchParams }: PageProps<"/classes">) {
  const raw = await searchParams;
  const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) || undefined;
  const f = classSearchSchema.parse({
    q: first(raw.q), subject: first(raw.subject), level: first(raw.level),
    format: first(raw.format), city: first(raw.city), sort: first(raw.sort), page: first(raw.page),
  });
  const [t, cat, result] = await Promise.all([getTranslations("classes"), getTranslations("catalog"), searchClasses(f)]);

  /** URL for the current filters with some keys replaced/removed. Changing filters resets the page. */
  const href = (patch: Partial<Record<FilterKey, string | number | undefined>>) => {
    const next: Record<string, string | number | undefined> = { ...f, page: undefined, ...patch };
    const p = new URLSearchParams();
    for (const [k, v] of Object.entries(next)) {
      if (v === undefined || v === "" || (k === "page" && v === 1) || (k === "sort" && v === "soon")) continue;
      p.set(k, String(v));
    }
    const s = p.toString();
    return s ? `/classes?${s}` : "/classes";
  };

  const toggle = (key: "level" | "format", value: string) => href({ [key]: f[key] === value ? undefined : value });

  const quick = [
    { key: "level" as const, value: "abiturient", label: cat("levelsShort.abiturient") },
    { key: "format" as const, value: "online", label: cat("formats.online") },
    { key: "format" as const, value: "offline", label: cat("formats.offline") },
  ];

  const active = [
    f.q && { key: "q", label: t("searchFor", { q: f.q }) },
    f.subject && { key: "subject", label: cat(`subjects.${f.subject}`) },
    f.level && { key: "level", label: f.level === "abiturient" ? cat("levelsShort.abiturient") : cat(`levels.${f.level}`) },
    f.format && { key: "format", label: cat(`formats.${f.format}`) },
    f.city && { key: "city", label: cityLabel(cat, f.city) },
  ].filter(Boolean) as { key: FilterKey; label: string }[];

  // Filters hidden behind the phone disclosure (closed by default; active ones show as chips below).
  const panelCount = [f.subject, f.level, f.format, f.city].filter(Boolean).length;

  const sorts: { value: ClassSort; label: string }[] = [
    { value: "soon", label: t("sortSoon") },
    { value: "price", label: t("sortPrice") },
    { value: "seats", label: t("sortSeats") },
  ];
  const sort = f.sort ?? "soon";

  // Empty-state recovery: loosen the most restrictive filters first.
  const recovery = [
    f.format === "offline" && { href: href({ format: undefined, city: undefined }), label: t("showOnlineToo") },
    f.format === "online" && { href: href({ format: undefined }), label: t("showOfflineToo") },
    f.city && { href: href({ city: undefined }), label: t("anyCity") },
    f.level && { href: href({ level: undefined }), label: t("anyLevel") },
    f.subject && { href: href({ subject: undefined }), label: t("anySubject") },
    f.q && { href: href({ q: undefined }), label: t("clearSearch") },
  ].filter(Boolean) as { href: string; label: string }[];

  return (
    <section className="mx-auto flex max-w-6xl flex-col gap-5 px-4 py-8 sm:py-10">
      <h1 className="text-2xl font-semibold sm:text-3xl">{t("title")}</h1>

      <form method="get" action="/classes" role="search" className="flex flex-col gap-3">
        {f.sort && <input type="hidden" name="sort" value={f.sort} />}
        <div className="flex gap-2">
          <Label htmlFor="q" className="sr-only">{t("search")}</Label>
          <div className="relative min-w-0 flex-1">
            <Search aria-hidden className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input id="q" name="q" type="search" defaultValue={f.q} placeholder={t("searchPlaceholder")} className="h-9 pl-8" />
          </div>
          <Button type="submit" size="lg">{t("apply")}</Button>
        </div>

        <ul className="flex flex-wrap gap-2" aria-label={t("quickFilters")}>
          {quick.map((q) => {
            const on = f[q.key] === q.value;
            return (
              <li key={q.value}>
                <Link href={toggle(q.key, q.value)} aria-current={on ? "true" : undefined} className={cn(chip, on && chipOn)}>
                  {on && <Check aria-hidden className="size-3.5" />}
                  {q.label}
                </Link>
              </li>
            );
          })}
        </ul>

        <details
          className="filters-details group rounded-lg border lg:border-none lg:[&::details-content]:[content-visibility:visible] lg:[&::details-content]:h-auto"
        >
          <summary className="flex cursor-pointer list-none items-center gap-2 px-3 py-2 text-sm font-medium select-none lg:hidden [&::-webkit-details-marker]:hidden">
            <SlidersHorizontal aria-hidden className="size-4" />
            {t("filters")}
            {panelCount > 0 && (
              <span className="rounded-full bg-primary px-1.5 text-xs leading-5 text-primary-foreground tabular-nums">{panelCount}</span>
            )}
            <ChevronDown aria-hidden className="ml-auto size-4 transition-transform group-open:rotate-180" />
          </summary>
          <div className="grid gap-3 border-t p-3 sm:grid-cols-2 lg:grid-cols-[repeat(4,minmax(0,1fr))_auto] lg:items-end lg:border-none lg:p-0">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="subject">{t("subject")}</Label>
              <NativeSelect id="subject" name="subject" defaultValue={f.subject ?? ""} className="h-9">
                <option value="">{t("any")}</option>
                {SUBJECTS.map((s) => <option key={s} value={s}>{cat(`subjects.${s}`)}</option>)}
              </NativeSelect>
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="level">{t("level")}</Label>
              <NativeSelect id="level" name="level" defaultValue={f.level ?? ""} className="h-9">
                <option value="">{t("any")}</option>
                {LEVELS.map((l) => <option key={l} value={l}>{cat(`levels.${l}`)}</option>)}
              </NativeSelect>
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="format">{t("format")}</Label>
              <NativeSelect id="format" name="format" defaultValue={f.format ?? ""} className="h-9">
                <option value="">{t("any")}</option>
                <option value="online">{cat("formats.online")}</option>
                <option value="offline">{cat("formats.offline")}</option>
              </NativeSelect>
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="city">{t("city")}</Label>
              <NativeSelect id="city" name="city" defaultValue={f.city ?? ""} className="h-9">
                <option value="">{t("any")}</option>
                {CITIES.map((c) => <option key={c} value={c}>{cat(`cities.${c}`)}</option>)}
              </NativeSelect>
            </div>
            <div className="flex gap-2 sm:col-span-2 lg:col-span-1">
              <Button type="submit" variant="outline" size="lg">{t("applyFilters")}</Button>
              <Link href="/classes" className={buttonVariants({ variant: "ghost", size: "lg" })}>{t("reset")}</Link>
            </div>
          </div>
        </details>
      </form>

      <div className="flex flex-col gap-3 border-t pt-4 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
        <h2 className="font-sans text-sm font-medium tabular-nums" aria-live="polite">{t("results", { count: result.total })}</h2>
        {result.total > 1 && <nav aria-label={t("sort")} className="flex flex-wrap items-center gap-x-1 gap-y-1 text-sm">
          <span className="mr-1 text-muted-foreground">{t("sort")}:</span>
          {sorts.map((s) => (
            <Link
              key={s.value}
              href={href({ sort: s.value })}
              aria-current={sort === s.value ? "true" : undefined}
              className={cn(
                "rounded-md px-2 py-1 whitespace-nowrap hover:bg-muted",
                sort === s.value ? "bg-secondary font-medium text-secondary-foreground" : "text-muted-foreground",
              )}
            >
              {s.label}
            </Link>
          ))}
        </nav>}
      </div>

      {active.length > 0 && (
        <ul className="-mt-1 flex flex-wrap items-center gap-2" aria-label={t("activeFilters")}>
          {active.map((a) => (
            <li key={a.key}>
              <Link href={href({ [a.key]: undefined })} className={cn(chip, "h-7 bg-secondary pr-2 text-secondary-foreground")} aria-label={t("removeFilter", { label: a.label })}>
                <span className="max-w-48 truncate">{a.label}</span>
                <X aria-hidden className="size-3.5" />
              </Link>
            </li>
          ))}
          {active.length > 1 && (
            <li>
              <Link href={href({ q: undefined, subject: undefined, level: undefined, format: undefined, city: undefined })} className="px-1 text-sm text-muted-foreground underline hover:text-foreground">
                {t("clearAll")}
              </Link>
            </li>
          )}
        </ul>
      )}

      {result.classes.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-lg border border-dashed px-6 py-12 text-center">
          <p className="text-muted-foreground">{t("empty")}</p>
          {active.length > 0 && (
            <>
              <p className="text-sm">{t("emptyHint")}</p>
              <ul className="flex flex-wrap justify-center gap-2">
                {recovery.map((r) => (
                  <li key={r.label}><Link href={r.href} className={chip}>{r.label}</Link></li>
                ))}
                <li><Link href={href({ q: undefined, subject: undefined, level: undefined, format: undefined, city: undefined })} className={chip}>{t("clearAll")}</Link></li>
              </ul>
            </>
          )}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {result.classes.map((c) => (
            <ClassCard key={c.id} c={c} teacher={result.teachers.get(c.teacherId)} sponsors={result.sponsors.get(c.teacherId) ?? []} />
          ))}
        </div>
      )}

      {result.pages > 1 && (
        <nav className="flex items-center justify-center gap-2" aria-label={t("pagination")}>
          {f.page > 1 && (
            <Link className={buttonVariants({ variant: "outline", size: "icon" })} href={href({ page: f.page - 1 })} aria-label={t("prevPage")}>
              <ChevronLeft aria-hidden />
            </Link>
          )}
          <span className="text-sm tabular-nums">{f.page} / {result.pages}</span>
          {f.page < result.pages && (
            <Link className={buttonVariants({ variant: "outline", size: "icon" })} href={href({ page: f.page + 1 })} aria-label={t("nextPage")}>
              <ChevronRight aria-hidden />
            </Link>
          )}
        </nav>
      )}
    </section>
  );
}
