import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { ArrowRight, GraduationCap, HandCoins, ShieldCheck } from "lucide-react";
import { SUBJECTS, SUBJECT_INK } from "@/lib/catalog";
import type { HomeSponsor } from "@/lib/home";
import { buttonVariants } from "@/components/ui/button";

/** Subject shortcuts plus the prominent abiturient entry. */
export async function SubjectEntry({ abiturientOpen }: { abiturientOpen: number }) {
  const [t, cat] = await Promise.all([getTranslations("home"), getTranslations("catalog")]);
  return (
    <section aria-labelledby="home-subjects" className="mx-auto max-w-6xl px-4 py-12 sm:py-16">
      <h2 id="home-subjects" className="text-2xl font-semibold tracking-tight">{t("subjects.title")}</h2>
      <div className="mt-6 grid gap-4 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <Link
          href="/classes?level=abiturient"
          className="group flex flex-col justify-between gap-6 rounded-lg bg-primary p-5 text-primary-foreground transition-colors hover:bg-primary/92 sm:p-6"
        >
          <span className="flex items-start gap-3">
            <GraduationCap aria-hidden className="mt-0.5 size-6 shrink-0 opacity-90" strokeWidth={1.75} />
            <span>
              <span className="block font-heading text-xl font-semibold">{t("subjects.abiturientTitle")}</span>
              <span className="mt-1 block text-sm text-primary-foreground/80">{t("subjects.abiturientBody")}</span>
            </span>
          </span>
          <span className="flex items-center justify-between gap-3 text-sm font-medium">
            <span className="tabular-nums">{abiturientOpen > 0 ? t("subjects.openCount", { count: abiturientOpen }) : t("subjects.abiturientCta")}</span>
            <ArrowRight aria-hidden className="size-4 transition-transform duration-150 ease-out group-hover:translate-x-0.5" />
          </span>
        </Link>
        <ul className="flex flex-wrap content-start gap-2">
          {SUBJECTS.filter((s) => s !== "other").map((s) => (
            <li key={s}>
              <Link
                href={`/classes?subject=${s}`}
                className="inline-flex min-h-11 items-center gap-2 rounded-md border bg-card px-3.5 text-sm transition-colors hover:border-primary/40 hover:bg-secondary"
              >
                <span aria-hidden className="size-2 rounded-full" style={{ background: SUBJECT_INK[s] }} />
                {cat(`subjects.${s}`)}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** Three ordered steps along a ruled line, plus the two trust facts. */
export async function HowItWorks() {
  const t = await getTranslations("home");
  const steps = ["find", "apply", "approved"] as const;
  return (
    <section aria-labelledby="home-how" className="border-y bg-secondary/40">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:py-16">
        <h2 id="home-how" className="text-2xl font-semibold tracking-tight">{t("how.title")}</h2>
        <ol className="relative mt-8 grid gap-8 md:grid-cols-3 md:gap-6">
          {/* the rule the steps hang on: vertical on phones, horizontal on md+ */}
          <span aria-hidden className="absolute top-4 bottom-4 left-4 w-px bg-border md:top-4 md:right-0 md:bottom-auto md:left-4 md:h-px md:w-auto" />
          {steps.map((s, i) => (
            <li key={s} className="relative grid content-start grid-cols-[2rem_minmax(0,1fr)] gap-4 md:grid-cols-1 md:gap-3">
              <span className="relative grid size-8 place-items-center rounded-full border border-primary/30 bg-background font-heading text-sm font-semibold text-primary tabular-nums">
                {i + 1}
              </span>
              <span>
                <span className="block font-heading text-lg font-semibold">{t(`how.steps.${s}.title`)}</span>
                <span className="mt-1 block max-w-[38ch] text-sm text-muted-foreground">{t(`how.steps.${s}.body`)}</span>
                {s !== "find" && (
                  // Applications and chat are not built yet: say so instead of promising them.
                  <span className="mt-2 inline-block rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground">{t("how.soon")}</span>
                )}
              </span>
            </li>
          ))}
        </ol>
        <div className="mt-10 grid gap-x-8 gap-y-4 border-t pt-6 text-sm sm:grid-cols-2">
          <p className="flex gap-3">
            <HandCoins aria-hidden className="mt-0.5 size-5 shrink-0 text-primary" strokeWidth={1.75} />
            <span><span className="font-medium">{t("how.paymentTitle")}</span> <span className="text-muted-foreground">{t("how.paymentBody")}</span></span>
          </p>
          <p className="flex gap-3">
            <ShieldCheck aria-hidden className="mt-0.5 size-5 shrink-0 text-primary" strokeWidth={1.75} />
            <span><span className="font-medium">{t("how.verifiedTitle")}</span> <span className="text-muted-foreground">{t("how.verifiedBody")}</span></span>
          </p>
        </div>
      </div>
    </section>
  );
}

const initials = (name: string) =>
  name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]!.toUpperCase()).join("") || "?";

/** Quiet wordmarks of businesses that sponsor teachers. Renders nothing without sponsors. */
export async function SponsorStrip({ sponsors }: { sponsors: HomeSponsor[] }) {
  if (!sponsors.length) return null;
  const t = await getTranslations("home");
  return (
    <section aria-labelledby="home-sponsors" className="mx-auto max-w-6xl px-4 pt-12 sm:pt-16">
      <div className="grid gap-6 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:items-center">
        <div>
          <h2 id="home-sponsors" className="text-xl font-semibold tracking-tight">{t("sponsors.title")}</h2>
          <p className="mt-2 max-w-[48ch] text-sm text-muted-foreground">{t("sponsors.body")}</p>
        </div>
        <ul className="flex flex-wrap gap-x-8 gap-y-4">
          {sponsors.map((s) => (
            <li key={s.businessId} className="flex min-w-0 items-center gap-2.5">
              <span aria-hidden className="grid size-9 shrink-0 place-items-center rounded-md border bg-card font-heading text-sm font-semibold text-primary">
                {initials(s.name)}
              </span>
              <span className="min-w-0">
                <span className="block max-w-48 truncate font-heading font-semibold text-foreground/85">{s.name}</span>
                <span className="block text-xs text-muted-foreground">{t("sponsors.teacherCount", { count: s.teacherCount })}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** Closing call to teachers. */
export async function TeacherCta() {
  const t = await getTranslations("home");
  return (
    <section aria-labelledby="home-teach" className="mx-auto max-w-6xl px-4 pt-12 pb-16 sm:pt-16 sm:pb-24">
      <div className="flex flex-col gap-6 rounded-lg border bg-card p-6 sm:p-8 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 id="home-teach" className="text-2xl font-semibold tracking-tight">{t("teachCta.title")}</h2>
          <p className="mt-2 max-w-[60ch] text-muted-foreground">{t("teachCta.body")}</p>
        </div>
        <Link href="/register?role=teacher" className={buttonVariants({ size: "lg", className: "shrink-0" })}>
          {t("teachCta.action")}
        </Link>
      </div>
    </section>
  );
}
