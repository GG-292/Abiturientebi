import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { ArrowRight } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { ClassCard } from "@/components/class-card";
import { WeekTimetable } from "@/components/home/week-timetable";
import { HowItWorks, SponsorStrip, SubjectEntry, TeacherCta } from "@/components/home/sections";
import { getHomeData } from "@/lib/home";

export default async function Home() {
  const [t, data] = await Promise.all([getTranslations("home"), getHomeData()]);

  return (
    <>
      <section className="mx-auto flex max-w-6xl flex-col gap-8 px-4 pt-8 pb-12 sm:pt-12 lg:gap-10 lg:pt-14 lg:pb-16">
        <div className="grid gap-5 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-end lg:gap-12">
          <h1 className="text-[1.75rem] leading-[1.2] font-semibold tracking-tight sm:text-4xl lg:text-[2.6rem] lg:leading-[1.15]">{t("hero.title")}</h1>
          <div className="flex flex-col items-start gap-5">
            <p className="max-w-[52ch] text-base text-muted-foreground text-pretty sm:text-lg lg:text-base">{t("hero.subtitle")}</p>
            <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
              <Link href="/classes" className={buttonVariants({ size: "lg", className: "gap-2" })}>
                {t("hero.browse")}
                <ArrowRight aria-hidden className="size-4" />
              </Link>
              <Link href="/register?role=teacher" className={buttonVariants({ size: "lg", variant: "outline" })}>
                {t("hero.teach")}
              </Link>
            </div>
          </div>
        </div>
        <figure className="flex min-w-0 flex-col gap-3">
          <figcaption className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
            <span className="font-heading text-lg font-semibold">{t("timetable.title")}</span>
            <span className="text-sm text-muted-foreground">{t("timetable.hint")}</span>
          </figcaption>
          <WeekTimetable blocks={data.blocks} />
        </figure>
      </section>

      {data.featured.length > 0 && (
        <section aria-labelledby="home-featured" className="mx-auto max-w-6xl px-4 pb-4">
          <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-2">
            <h2 id="home-featured" className="text-2xl font-semibold tracking-tight">{t("featured.title")}</h2>
            <Link href="/classes" className="inline-flex items-center gap-1 text-sm font-medium text-primary underline-offset-4 hover:underline">
              {t("featured.all", { count: data.totalOpen })}
              <ArrowRight aria-hidden className="size-3.5" />
            </Link>
          </div>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {data.featured.map((c) => (
              <ClassCard key={c.id} c={c} teacher={data.teachers.get(c.teacherId)} sponsors={data.sponsorsByTeacher.get(c.teacherId) ?? []} />
            ))}
          </div>
        </section>
      )}

      <SubjectEntry abiturientOpen={data.abiturientOpen} />
      <HowItWorks />
      <SponsorStrip sponsors={data.sponsors} />
      <TeacherCta />
    </>
  );
}
