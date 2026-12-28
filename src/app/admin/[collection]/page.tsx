import Link from "next/link";
import { notFound } from "next/navigation";
import { getLocale, getTranslations } from "next-intl/server";
import { ArrowDown, ArrowUp, ArrowUpDown, ChevronLeft, ChevronRight, Database, Plus } from "lucide-react";
import { getCollection } from "@/lib/admin/registry";
import { listDocs } from "@/lib/admin/data";
import type { Field } from "@/lib/admin/fields";
import { AdminFilters } from "@/components/admin/filters";
import { Value } from "@/components/admin/value";
import { ButtonLink } from "@/components/ui/button-link";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia } from "@/components/ui/empty";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

/** URL for this table with the current query, some params changed (null removes one). */
function hrefWith(key: string, values: Record<string, string>, changes: Record<string, string | null>) {
  const params = new URLSearchParams();
  for (const [k, v] of Object.entries({ ...values, ...changes })) if (v) params.set(k, v);
  const qs = params.toString();
  return qs ? `/admin/${key}?${qs}` : `/admin/${key}`;
}

export default async function AdminCollectionPage({ params, searchParams }: PageProps<"/admin/[collection]">) {
  const { collection: key } = await params;
  const c = getCollection(key);
  if (!c) notFound();

  const [t, locale, list] = await Promise.all([getTranslations("admin"), getLocale(), listDocs(c, await searchParams)]);
  const { rows, total, pages, query, filters, labels } = list;
  const name = t(`collection.${key}`);
  const columns = c.columns.map((n) => c.fields.find((f) => f.name === n)).filter((f): f is Field => !!f);
  // Sort and page are not filters: an empty result with only those set means an empty collection.
  const filtered = Object.keys(query.values).some((k) => k !== "sort" && k !== "dir");
  const values = { ...query.values, ...(query.page > 1 ? { page: String(query.page) } : {}) };
  const valueProps = { labels, locale, emptyLabel: t("doc.empty"), yes: t("doc.yes"), no: t("doc.no") };

  return (
    <>
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-3xl font-semibold sm:text-4xl">{name}</h1>
          <p className="text-base text-muted-foreground tabular-nums" aria-live="polite">{t("list.results", { total })}</p>
        </div>
        <ButtonLink href={`/admin/${key}/new`}>
          <Plus aria-hidden />
          {t("list.new")}
        </ButtonLink>
      </header>

      <AdminFilters collection={key} filters={filters} query={query} />

      {rows.length === 0 ? (
        <Empty className="border border-dashed">
          <EmptyHeader>
            <EmptyMedia variant="icon"><Database aria-hidden /></EmptyMedia>
            <EmptyDescription className="text-base">{filtered ? t("list.empty") : t("list.emptyAll")}</EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <div className="overflow-x-auto rounded-xl border bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                {columns.map((f) => {
                  const active = query.sort === f.name;
                  // First click sorts descending (newest / largest first), the next click flips it.
                  const nextDir = active && query.dir === -1 ? "asc" : "desc";
                  const Icon = !active ? ArrowUpDown : query.dir === 1 ? ArrowUp : ArrowDown;
                  return (
                    <TableHead key={f.name} aria-sort={active ? (query.dir === 1 ? "ascending" : "descending") : undefined}>
                      {f.kind === "json" ? (
                        f.name
                      ) : (
                        <Link
                          href={hrefWith(key, query.values, { sort: f.name, dir: nextDir, page: null })}
                          aria-label={t("list.sortBy", { field: f.name })}
                          className="inline-flex items-center gap-1 rounded-sm outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
                        >
                          {f.name}
                          <Icon aria-hidden className={active ? "size-4" : "size-4 opacity-40"} />
                        </Link>
                      )}
                    </TableHead>
                  );
                })}
                <TableHead><span className="sr-only">{t("list.actions")}</span></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((row) => (
                <TableRow key={row._id}>
                  {columns.map((f, i) => (
                    <TableCell key={f.name} className="align-top">
                      {i === 0 && f.kind !== "objectId" ? (
                        <Link href={`/admin/${key}/${row._id}`} className="font-medium text-primary underline-offset-4 hover:underline">
                          <Value field={f} value={row[f.name]} compact {...valueProps} />
                        </Link>
                      ) : (
                        <Value field={f} value={row[f.name]} compact {...valueProps} />
                      )}
                    </TableCell>
                  ))}
                  <TableCell className="text-right align-top">
                    <ButtonLink variant="ghost" size="sm" href={`/admin/${key}/${row._id}`}>
                      {t("list.view")}
                    </ButtonLink>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      {pages > 1 && (
        <nav aria-label={t("list.page", { page: query.page, pages })} className="flex flex-wrap items-center justify-between gap-4">
          <p className="text-sm text-muted-foreground tabular-nums">{t("list.page", { page: query.page, pages })}</p>
          <div className="flex gap-2">
            {query.page > 1 ? (
              <ButtonLink variant="outline" size="sm" href={hrefWith(key, values, { page: query.page - 1 > 1 ? String(query.page - 1) : null })}>
                <ChevronLeft aria-hidden />
                {t("list.previous")}
              </ButtonLink>
            ) : null}
            {query.page < pages ? (
              <ButtonLink variant="outline" size="sm" href={hrefWith(key, values, { page: String(query.page + 1) })}>
                {t("list.next")}
                <ChevronRight aria-hidden />
              </ButtonLink>
            ) : null}
          </div>
        </nav>
      )}
    </>
  );
}
