import { getTranslations } from "next-intl/server";
import { Check, ChevronDown, ChevronLeft, ChevronRight, Search, SlidersHorizontal, X } from "lucide-react";
import { classSearchSchema, type ClassSort } from "@/lib/validation";
import { searchClasses } from "@/lib/classes";
import { CITIES, FORMATS, LEVELS, SUBJECTS } from "@/lib/catalog";
import { ClassCard } from "@/components/class-card";
import { cityLabel } from "@/components/classes/labels";
import { Input } from "@/components/ui/input";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ButtonLink } from "@/components/ui/button-link";
import { Card, CardContent } from "@/components/ui/card";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { Field, FieldLabel } from "@/components/ui/field";
import { Pagination, PaginationContent, PaginationItem, PaginationLink } from "@/components/ui/pagination";
import { OptionSelect } from "@/components/option-select";

type FilterKey = "q" | "subject" | "level" | "format" | "city" | "sort" | "page";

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

  const clearHref = href({ q: undefined, subject: undefined, level: undefined, format: undefined, city: undefined });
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

  const fields = [
    { name: "subject" as const, label: t("subject"), options: SUBJECTS.map((x) => ({ value: x as string, label: cat(`subjects.${x}`) })) },
    { name: "level" as const, label: t("level"), options: LEVELS.map((x) => ({ value: x as string, label: cat(`levels.${x}`) })) },
    { name: "format" as const, label: t("format"), options: FORMATS.map((x) => ({ value: x as string, label: cat(`formats.${x}`) })) },
    { name: "city" as const, label: t("city"), options: CITIES.map((x) => ({ value: x as string, label: cat(`cities.${x}`) })) },
  ];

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
    <section className="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-10 sm:px-6 sm:py-14">
      <h1 className="text-3xl font-semibold sm:text-4xl">{t("title")}</h1>

      <Card>
        <CardContent>
          <form method="get" action="/classes" role="search" className="flex flex-col gap-5">
            {f.sort && <Input type="hidden" name="sort" value={f.sort} readOnly />}
            <div className="flex flex-col gap-3 sm:flex-row">
              <Label htmlFor="q" className="sr-only">{t("search")}</Label>
              <InputGroup className="h-13 min-w-0 flex-1">
                <InputGroupAddon><Search aria-hidden /></InputGroupAddon>
                <InputGroupInput key={f.q} id="q" name="q" type="search" defaultValue={f.q} placeholder={t("searchPlaceholder")} />
              </InputGroup>
              <Button type="submit" size="lg">{t("apply")}</Button>
            </div>

            <ul className="flex flex-wrap gap-2" aria-label={t("quickFilters")}>
              {quick.map((q) => {
                const on = f[q.key] === q.value;
                return (
                  <li key={q.value}>
                    <ButtonLink
                      href={toggle(q.key, q.value)}
                      aria-current={on ? "true" : undefined}
                      variant="outline"
                      className={on ? "rounded-full border-primary bg-secondary text-secondary-foreground hover:bg-secondary" : "rounded-full"}
                    >
                      {on && <Check aria-hidden />}
                      {q.label}
                    </ButtonLink>
                  </li>
                );
              })}
            </ul>

            {/* Phones fold the filters away; from lg they are always open. hiddenUntilFound keeps
                the fields mounted, so a search with the panel closed still submits them. */}
            <Collapsible>
              <CollapsibleTrigger render={<Button variant="outline" size="lg" className="group w-full justify-start px-5 lg:hidden" />}>
                <SlidersHorizontal aria-hidden />
                {t("filters")}
                {panelCount > 0 && <Badge className="tabular-nums">{panelCount}</Badge>}
                <ChevronDown aria-hidden className="ml-auto transition-transform group-aria-expanded:rotate-180" />
              </CollapsibleTrigger>
              <CollapsibleContent hiddenUntilFound className="lg:block lg:[content-visibility:visible]">
                <div className="grid grid-cols-1 gap-5 pt-5 sm:grid-cols-2 lg:grid-cols-4 lg:border-t lg:pt-6">
                  {fields.map((x) => (
                    <Field key={x.name} className="min-w-0">
                      <FieldLabel htmlFor={x.name}>{x.label}</FieldLabel>
                      <OptionSelect key={f[x.name]} id={x.name} name={x.name} defaultValue={f[x.name] ?? ""} options={[{ value: "", label: t("any") }, ...x.options]} />
                    </Field>
                  ))}
                  <div className="flex flex-wrap gap-3 sm:col-span-2 lg:col-span-4">
                    <Button type="submit">{t("applyFilters")}</Button>
                    <ButtonLink href="/classes" variant="ghost">{t("reset")}</ButtonLink>
                  </div>
                </div>
              </CollapsibleContent>
            </Collapsible>
          </form>
        </CardContent>
      </Card>

      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <h2 className="text-2xl font-semibold tabular-nums" aria-live="polite">{t("results", { count: result.total })}</h2>
        {result.total > 1 && (
          <nav aria-label={t("sort")} className="flex flex-wrap items-center gap-1">
            <span className="mr-2 text-sm text-muted-foreground">{t("sort")}:</span>
            {sorts.map((x) => (
              <ButtonLink
                key={x.value}
                href={href({ sort: x.value })}
                aria-current={sort === x.value ? "true" : undefined}
                variant={sort === x.value ? "secondary" : "ghost"}
                className={sort === x.value ? "px-4" : "px-4 text-muted-foreground"}
              >
                {x.label}
              </ButtonLink>
            ))}
          </nav>
        )}
      </div>

      {active.length > 0 && (
        <ul className="-mt-3 flex flex-wrap items-center gap-2" aria-label={t("activeFilters")}>
          {active.map((a) => (
            <li key={a.key}>
              <ButtonLink href={href({ [a.key]: undefined })} variant="secondary" size="sm" className="rounded-full" aria-label={t("removeFilter", { label: a.label })}>
                <span className="max-w-56 truncate">{a.label}</span>
                <X aria-hidden />
              </ButtonLink>
            </li>
          ))}
          {active.length > 1 && (
            <li><ButtonLink href={clearHref} variant="link" size="sm">{t("clearAll")}</ButtonLink></li>
          )}
        </ul>
      )}

      {result.classes.length === 0 ? (
        <Empty>
          <EmptyHeader>
            <EmptyMedia variant="icon"><Search aria-hidden /></EmptyMedia>
            <EmptyTitle>{t("empty")}</EmptyTitle>
            {active.length > 0 && <EmptyDescription className="text-base">{t("emptyHint")}</EmptyDescription>}
          </EmptyHeader>
          {active.length > 0 && (
            <EmptyContent>
              <ul className="flex flex-wrap justify-center gap-2">
                {[...recovery, { href: clearHref, label: t("clearAll") }].map((r) => (
                  <li key={r.label}><ButtonLink href={r.href} variant="outline" className="rounded-full">{r.label}</ButtonLink></li>
                ))}
              </ul>
            </EmptyContent>
          )}
        </Empty>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
          {result.classes.map((c) => (
            <ClassCard key={c.id} c={c} teacher={result.teachers.get(c.teacherId)} sponsors={result.sponsors.get(c.teacherId) ?? []} />
          ))}
        </div>
      )}

      {result.pages > 1 && (
        <Pagination aria-label={t("pagination")}>
          <PaginationContent className="gap-4">
            {f.page > 1 && (
              <PaginationItem>
                <PaginationLink isActive aria-current={undefined} size="icon-lg" href={href({ page: f.page - 1 })} aria-label={t("prevPage")}><ChevronLeft aria-hidden /></PaginationLink>
              </PaginationItem>
            )}
            <PaginationItem className="text-lg tabular-nums">{f.page} / {result.pages}</PaginationItem>
            {f.page < result.pages && (
              <PaginationItem>
                <PaginationLink isActive aria-current={undefined} size="icon-lg" href={href({ page: f.page + 1 })} aria-label={t("nextPage")}><ChevronRight aria-hidden /></PaginationLink>
              </PaginationItem>
            )}
          </PaginationContent>
        </Pagination>
      )}
    </section>
  );
}
