import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { ArrowRight, CalendarClock, CircleCheck, HandCoins, Send, ShieldCheck } from "lucide-react";
import { SUBJECTS, WEEKDAYS } from "@/lib/catalog";
import type { HomeSponsor } from "@/lib/home";
import { initials } from "@/lib/format";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button-link";
import { Item, ItemContent, ItemDescription, ItemGroup, ItemMedia, ItemTitle } from "@/components/ui/item";
import { SeatMeter } from "@/components/seat-meter";
import { SubjectCover } from "@/components/home/subject-cover";
import { SubjectWall } from "@/components/home/subject-wall";
import { cn } from "@/lib/utils";

/** Every subject as a cover on the turning wall. */
export async function SubjectEntry() {
  const [t, cat] = await Promise.all([getTranslations("home"), getTranslations("catalog")]);
  const items = SUBJECTS.filter((s) => s !== "other").map((s) => {
    const name = cat(`subjects.${s}`);
    return { key: s, href: `/classes?subject=${s}`, name, cover: <SubjectCover subject={s} name={name} /> };
  });
  return (
    <section aria-labelledby="home-subjects" className="pt-8 pb-12 sm:pb-16">
      <h2 id="home-subjects" className="mx-auto max-w-7xl px-4 text-2xl sm:px-6">{t("subjects.title")}</h2>
      <SubjectWall items={items} labels={{ prev: t("wall.prev"), next: t("wall.next"), pause: t("wall.pause"), play: t("wall.play") }} />
    </section>
  );
}

/** The national-exam audience gets the whole width. */
export async function AbiturientEntry({ open }: { open: number }) {
  const t = await getTranslations("home");
  return (
    <section aria-labelledby="home-abiturient" className="bg-[var(--blush)]">
      <Link href="/classes?level=abiturient" className="group block overflow-clip outline-none focus-visible:ring-4 focus-visible:ring-ring focus-visible:ring-inset">
        <span className="mx-auto block max-w-7xl px-4 py-12 sm:px-6 sm:py-16">
          <h2 id="home-abiturient" className="text-[clamp(2.9rem,13.4vw,11.5rem)] leading-none whitespace-nowrap">{t("subjects.abiturientTitle")}</h2>
          <span className="mt-6 flex flex-wrap items-center justify-between gap-6">
            <span className="max-w-[34ch] text-xl font-medium">{t("subjects.abiturientBody")}</span>
            <span className="inline-flex min-h-14 items-center gap-4 rounded-full bg-primary py-3 pr-4 pl-7 text-lg font-semibold text-primary-foreground tabular-nums">
              {open > 0 ? t("subjects.openCount", { count: open }) : t("subjects.abiturientCta")}
              <ArrowRight aria-hidden className="size-7 transition-transform duration-300 ease-out group-hover:translate-x-1.5" />
            </span>
          </span>
        </span>
      </Link>
    </section>
  );
}

/** Three steps, each next to the piece of product it happens in. The panels pile up on scroll. */
export async function HowItWorks() {
  const t = await getTranslations("home");
  const steps = [
    { key: "find", field: "bg-[var(--sky)]", demo: <FindDemo /> },
    { key: "apply", field: "bg-[var(--blush)]", demo: <ApplyDemo /> },
    { key: "approved", field: "bg-[var(--hot)]", demo: <ApprovedDemo /> },
  ] as const;
  return (
    <section aria-labelledby="home-how" className="bg-primary text-primary-foreground">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24">
        <h2 id="home-how" className="text-4xl lg:text-5xl">{t("how.title")}</h2>
        <ol className="pile mt-10 flex flex-col gap-6">
          {steps.map((s, i) => (
            <li key={s.key} style={{ "--i": i } as React.CSSProperties}>
              <div className={cn("grid grid-cols-1 gap-10 rounded-[2rem] p-6 text-foreground sm:p-10 lg:min-h-[30rem] lg:grid-cols-2 lg:items-center lg:gap-16 lg:p-14", s.field)}>
                <div>
                  <h3 className="text-3xl lg:text-4xl"><span className="tabular-nums">{i + 1}.</span> {t(`how.steps.${s.key}.title`)}</h3>
                  <p className="mt-4 max-w-[40ch] text-lg text-pretty">{t(`how.steps.${s.key}.body`)}</p>
                  {/* Applications and chat are not built yet: say so instead of promising them. */}
                  {s.key !== "find" && <Badge className="mt-6">{t("how.soon")}</Badge>}
                </div>
                <figure>
                  <div inert className="rounded-3xl bg-card p-6 shadow-[0_40px_60px_-34px_oklch(0.24_0.085_8/0.8)] sm:p-8">{s.demo}</div>
                  <figcaption className="mt-4 text-sm">{t("demo.sample")}</figcaption>
                </figure>
              </div>
            </li>
          ))}
        </ol>
        <div className="mt-16 grid grid-cols-1 gap-10 md:grid-cols-2 lg:mt-24 lg:gap-16">
          <div>
            <HandCoins aria-hidden className="size-10 text-[var(--hot)]" strokeWidth={1.75} />
            <h3 className="mt-4 text-2xl">{t("how.paymentTitle")}</h3>
            <p className="mt-2 max-w-[46ch] text-lg text-primary-foreground/80">{t("how.paymentBody")}</p>
          </div>
          <div>
            <ShieldCheck aria-hidden className="size-10 text-[var(--hot)]" strokeWidth={1.75} />
            <h3 className="mt-4 text-2xl">{t("how.verifiedTitle")}</h3>
            <p className="mt-2 max-w-[46ch] text-lg text-primary-foreground/80">{t("how.verifiedBody")}</p>
          </div>
        </div>
      </div>
    </section>
  );
}

async function FindDemo() {
  const [t, cat] = await Promise.all([getTranslations("home"), getTranslations("catalog")]);
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap gap-2">
        <Badge>{cat("subjects.math")}</Badge>
        <Badge variant="secondary">{cat("levelsShort.abiturient")}</Badge>
        <Badge variant="secondary">{cat("cities.Tbilisi")}</Badge>
      </div>
      <p className="font-heading text-2xl font-extrabold [font-stretch:85%]">{t("demo.group")}</p>
      <p className="flex items-center gap-3 text-base"><CalendarClock aria-hidden className="size-5 shrink-0" />{cat("daysShort.mon")} 18:00–19:30, {cat("daysShort.thu")} 18:00–19:30</p>
      <SeatMeter active={8} capacity={12} />
    </div>
  );
}

async function ApplyDemo() {
  const [t, cat] = await Promise.all([getTranslations("home"), getTranslations("catalog")]);
  return (
    <div className="flex flex-col gap-7">
      <p className="font-heading text-2xl font-extrabold [font-stretch:85%]">{t("demo.group")}</p>
      <div className="grid grid-cols-7 gap-1.5">
        {WEEKDAYS.map((d) => {
          const on = d === "mon" || d === "thu";
          return (
            <span key={d} className={cn("flex h-24 flex-col justify-between rounded-xl p-2 text-center text-xs font-semibold", on ? "bg-[var(--hot)]" : "bg-muted text-muted-foreground")}>
              {cat(`daysShort.${d}`)}
              {on && <span className="tabular-nums">18:00</span>}
            </span>
          );
        })}
      </div>
      <span className="flex h-14 items-center justify-center gap-3 rounded-xl bg-primary text-lg font-semibold text-primary-foreground"><Send aria-hidden className="size-5" />{t("how.steps.apply.title")}</span>
    </div>
  );
}

async function ApprovedDemo() {
  const t = await getTranslations("home");
  return (
    <div className="flex flex-col gap-4 text-base">
      <p className="flex items-center gap-3 rounded-2xl bg-success-soft px-5 py-4 font-semibold"><CircleCheck aria-hidden className="size-6 shrink-0 text-success" />{t("demo.approved")}</p>
      <p className="mt-2 max-w-[85%] self-start rounded-2xl rounded-bl-sm bg-secondary px-5 py-3.5">{t("demo.teacherMessage")}</p>
      <p className="max-w-[85%] self-end rounded-2xl rounded-br-sm bg-primary px-5 py-3.5 text-primary-foreground">{t("demo.studentMessage")}</p>
    </div>
  );
}

/** Quiet wordmarks of businesses that sponsor teachers. Renders nothing without sponsors. */
export async function SponsorStrip({ sponsors }: { sponsors: HomeSponsor[] }) {
  if (!sponsors.length) return null;
  const t = await getTranslations("home");
  return (
    <section aria-labelledby="home-sponsors" className="on-white">
      <div className="mx-auto grid max-w-7xl px-4 py-16 sm:px-6 sm:py-24 gap-6 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:items-center">
        <div>
          <h2 id="home-sponsors" className="text-3xl">{t("sponsors.title")}</h2>
          <p className="mt-3 max-w-[48ch] text-base text-muted-foreground">{t("sponsors.body")}</p>
        </div>
        <ItemGroup className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {sponsors.map((s) => (
            <Item key={s.businessId} role="listitem" variant="outline" className="flex-nowrap bg-card">
              <ItemMedia><Avatar aria-hidden><AvatarFallback>{initials(s.name)}</AvatarFallback></Avatar></ItemMedia>
              <ItemContent className="min-w-0">
                <ItemTitle className="block w-full truncate font-heading">{s.name}</ItemTitle>
                <ItemDescription>{t("sponsors.teacherCount", { count: s.teacherCount })}</ItemDescription>
              </ItemContent>
            </Item>
          ))}
        </ItemGroup>
      </div>
    </section>
  );
}

/** Closing call to teachers. */
export async function TeacherCta() {
  const t = await getTranslations("home");
  return (
    <section aria-labelledby="home-teach" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-32">
      <h2 id="home-teach" className="max-w-[16ch] text-[clamp(2.1rem,9.5vw,3.4rem)] leading-[1.04] lg:text-[clamp(4rem,6.6vw,6rem)]">{t("teachCta.title")}</h2>
      <div className="mt-8 flex flex-col items-start gap-8 lg:flex-row lg:items-end lg:justify-between">
        <p className="max-w-[52ch] text-lg text-pretty">{t("teachCta.body")}</p>
        <ButtonLink href="/register?role=teacher" size="lg" className="h-auto min-h-16 px-9 py-4 text-center text-lg font-semibold whitespace-normal">
          {t("teachCta.action")}
          <ArrowRight aria-hidden />
        </ButtonLink>
      </div>
    </section>
  );
}
