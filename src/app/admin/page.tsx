import Link from "next/link";
import { getFormatter, getTranslations } from "next-intl/server";
import { ArrowRight, Clock } from "lucide-react";
import { collectionStats, type CollectionStats } from "@/lib/admin/data";
import { connectDB } from "@/lib/db";
import { UserModel } from "@/models/User";
import { ButtonLink } from "@/components/ui/button-link";
import { Card, CardContent, CardHeader } from "@/components/ui/card";

function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

/** Admin home: a card per collection with its counts and its split by status-like fields. */
export default async function AdminOverview() {
  await connectDB();
  const [t, format, stats, pendingTeachers, pendingBusinesses] = await Promise.all([
    getTranslations("admin"),
    getFormatter(),
    collectionStats(),
    UserModel.countDocuments({ role: "teacher", status: "pending" }),
    UserModel.countDocuments({ role: "business", status: "pending" }),
  ]);
  const num = (n: number) => format.number(n);

  return (
    <>
      <header className="flex flex-col gap-2">
        <h1 className="text-3xl font-semibold sm:text-4xl">{t("stats.title")}</h1>
        <p className="max-w-prose text-lg text-pretty text-muted-foreground">{t("stats.body")}</p>
      </header>

      {pendingTeachers + pendingBusinesses > 0 && (
        <Card role="region" aria-labelledby="pending" className="border-warning/30 bg-warning-soft ring-0">
          <CardContent className="flex flex-wrap items-center gap-x-6 gap-y-3">
            <h2 id="pending" className="flex items-center gap-2 text-lg font-semibold text-warning-foreground">
              <Clock aria-hidden className="size-5" />
              {t("stats.pendingTitle")}
            </h2>
            <ButtonLink variant="outline" size="sm" href="/admin/users?role=teacher&status=pending">
              {t("stats.pendingTeachers", { count: pendingTeachers })}
              <ArrowRight aria-hidden />
            </ButtonLink>
            <ButtonLink variant="outline" size="sm" href="/admin/users?role=business&status=pending">
              {t("stats.pendingBusinesses", { count: pendingBusinesses })}
              <ArrowRight aria-hidden />
            </ButtonLink>
          </CardContent>
        </Card>
      )}

      <ul className="grid grid-cols-1 gap-6 md:grid-cols-2 2xl:grid-cols-3">
        {stats.map((s) => (
          <li key={s.key} className="flex">
            <StatCard s={s} name={t(`collection.${s.key}`)} t={t} num={num} />
          </li>
        ))}
      </ul>
    </>
  );
}

function StatCard({
  s,
  name,
  t,
  num,
}: {
  s: CollectionStats;
  name: string;
  t: Awaited<ReturnType<typeof getTranslations<"admin">>>;
  num: (n: number) => string;
}) {
  const facts = [
    s.last7 !== null && { label: t("stats.last7"), value: num(s.last7) },
    s.last30 !== null && { label: t("stats.last30"), value: num(s.last30) },
    s.sizeBytes !== null && { label: t("stats.size"), value: formatBytes(s.sizeBytes) },
  ].filter(Boolean) as { label: string; value: string }[];

  return (
    <Card className="w-full">
      <CardHeader className="flex flex-row items-start justify-between gap-4">
        <div className="min-w-0">
          <h2 className="text-lg font-semibold">
            <Link href={`/admin/${s.key}`} className="rounded-sm outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50">
              {name}
            </Link>
          </h2>
          <p className="mt-1 font-heading text-4xl font-semibold tabular-nums">{num(s.total)}</p>
          <p className="sr-only">{t("stats.documents", { count: s.total })}</p>
        </div>
        <ButtonLink variant="ghost" size="icon-sm" href={`/admin/${s.key}`} aria-label={t("stats.open", { name })}>
          <ArrowRight aria-hidden />
        </ButtonLink>
      </CardHeader>
      <CardContent className="flex flex-col gap-5">
        {facts.length > 0 ? (
          <dl className="grid grid-cols-3 gap-3 text-sm">
            {facts.map((f) => (
              <div key={f.label} className="flex flex-col gap-0.5">
                <dt className="text-muted-foreground">{f.label}</dt>
                <dd className="text-base font-medium tabular-nums">{f.value}</dd>
              </div>
            ))}
          </dl>
        ) : (
          <p className="text-sm text-muted-foreground">{t("stats.noTimestamps")}</p>
        )}
        {s.breakdowns.map((b) => (
          <Breakdown key={b.field} title={t("stats.byField", { field: b.field })} collection={s.key} field={b.field} counts={b.counts} total={s.total} num={num} />
        ))}
      </CardContent>
    </Card>
  );
}

/** Share of documents per value: one bar each, with the count as text (the bar is never the only cue). */
function Breakdown({
  title,
  collection,
  field,
  counts,
  total,
  num,
}: {
  title: string;
  collection: string;
  field: string;
  counts: { value: string; count: number }[];
  total: number;
  num: (n: number) => string;
}) {
  const max = Math.max(1, ...counts.map((c) => c.count));
  return (
    <section className="flex flex-col gap-2">
      <h3 className="text-sm font-medium text-muted-foreground">{title}</h3>
      <ul className="flex flex-col gap-1.5">
        {counts.map((c) => (
          <li key={c.value}>
            <Link
              href={`/admin/${collection}?${field}=${encodeURIComponent(c.value)}`}
              className="group grid grid-cols-[minmax(6rem,9rem)_1fr_auto] items-center gap-3 rounded-md text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
              title={total ? `${Math.round((c.count / total) * 100)}%` : undefined}
            >
              <span className="truncate group-hover:underline">{c.value}</span>
              <span className="h-2 rounded-full bg-muted" aria-hidden>
                <span className="block h-full rounded-full bg-primary" style={{ width: `${(c.count / max) * 100}%`, minWidth: c.count ? 4 : 0 }} />
              </span>
              <span className="w-10 text-right tabular-nums">{num(c.count)}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
