import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { classSearchSchema } from "@/lib/validation";
import { searchClasses } from "@/lib/classes";
import { CITIES, LEVELS, SUBJECTS } from "@/lib/catalog";
import { ClassCard } from "@/components/class-card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NativeSelect } from "@/components/ui/native-select";
import { Button, buttonVariants } from "@/components/ui/button";

export default async function ClassesPage({ searchParams }: PageProps<"/classes">) {
  const raw = await searchParams;
  const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) || undefined;
  const f = classSearchSchema.parse({
    q: first(raw.q), subject: first(raw.subject), level: first(raw.level),
    format: first(raw.format), city: first(raw.city), page: first(raw.page),
  });
  const [t, cat, result] = await Promise.all([getTranslations("classes"), getTranslations("catalog"), searchClasses(f)]);

  const pageHref = (page: number) => {
    const p = new URLSearchParams();
    for (const [k, v] of Object.entries({ ...f, page })) if (v !== undefined && v !== "" && !(k === "page" && v === 1)) p.set(k, String(v));
    const s = p.toString();
    return s ? `/classes?${s}` : "/classes";
  };

  return (
    <section className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10">
      <h1 className="text-2xl font-semibold">{t("title")}</h1>

      <form method="get" className="grid gap-3 rounded-lg border p-4 sm:grid-cols-2 lg:grid-cols-6 lg:items-end" role="search">
        <div className="flex flex-col gap-1.5 lg:col-span-2">
          <Label htmlFor="q">{t("search")}</Label>
          <Input id="q" name="q" defaultValue={f.q} placeholder={t("searchPlaceholder")} />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="subject">{t("subject")}</Label>
          <NativeSelect id="subject" name="subject" defaultValue={f.subject ?? ""}>
            <option value="">{t("any")}</option>
            {SUBJECTS.map((s) => <option key={s} value={s}>{cat(`subjects.${s}`)}</option>)}
          </NativeSelect>
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="level">{t("level")}</Label>
          <NativeSelect id="level" name="level" defaultValue={f.level ?? ""}>
            <option value="">{t("any")}</option>
            {LEVELS.map((l) => <option key={l} value={l}>{cat(`levels.${l}`)}</option>)}
          </NativeSelect>
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="format">{t("format")}</Label>
          <NativeSelect id="format" name="format" defaultValue={f.format ?? ""}>
            <option value="">{t("any")}</option>
            <option value="online">{cat("formats.online")}</option>
            <option value="offline">{cat("formats.offline")}</option>
          </NativeSelect>
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="city">{t("city")}</Label>
          <NativeSelect id="city" name="city" defaultValue={f.city ?? ""}>
            <option value="">{t("any")}</option>
            {CITIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </NativeSelect>
        </div>
        <div className="flex gap-2 sm:col-span-2 lg:col-span-6">
          <Button type="submit">{t("apply")}</Button>
          <Link href="/classes" className={buttonVariants({ variant: "ghost" })}>{t("reset")}</Link>
          <p className="ml-auto self-center text-sm text-muted-foreground" aria-live="polite">{t("results", { count: result.total })}</p>
        </div>
      </form>

      {result.classes.length === 0 ? (
        <p className="rounded-lg border border-dashed p-12 text-center text-muted-foreground">{t("empty")}</p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {result.classes.map((c) => (
            <ClassCard key={c.id} c={c} teacher={result.teachers.get(c.teacherId)} sponsors={result.sponsors.get(c.teacherId) ?? []} />
          ))}
        </div>
      )}

      {result.pages > 1 && (
        <nav className="flex items-center justify-center gap-2" aria-label={t("pagination")}>
          {f.page > 1 && <Link className={buttonVariants({ variant: "outline", size: "sm" })} href={pageHref(f.page - 1)}>←</Link>}
          <span className="text-sm tabular-nums">{f.page} / {result.pages}</span>
          {f.page < result.pages && <Link className={buttonVariants({ variant: "outline", size: "sm" })} href={pageHref(f.page + 1)}>→</Link>}
        </nav>
      )}
    </section>
  );
}
