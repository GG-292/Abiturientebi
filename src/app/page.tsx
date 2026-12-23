import { getTranslations } from "next-intl/server";
import { ArrowRight, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ButtonLink } from "@/components/ui/button-link";
import { Field, FieldLabel } from "@/components/ui/field";
import { OptionSelect } from "@/components/option-select";
import { ClassCard } from "@/components/class-card";
import { WeekTimetable } from "@/components/home/week-timetable";
import { AbiturientEntry, HowItWorks, SponsorStrip, SubjectEntry, TeacherCta } from "@/components/home/sections";
import { SubjectArt } from "@/components/home/subject-cover";
import { LEVELS, SUBJECTS } from "@/lib/catalog";
import { getHomeData } from "@/lib/home";
import "./home.css";

export default async function Home() {
  const [t, tc, cat, data] = await Promise.all([getTranslations("home"), getTranslations("classes"), getTranslations("catalog"), getHomeData()]);
  const any = { value: "", label: tc("any") };

  return (
    <div className="home">
      <section className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 sm:pt-8">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,9fr)_minmax(0,4fr)] lg:items-end lg:gap-10">
          <h1 className="text-[clamp(1.85rem,8.6vw,3rem)] leading-[1.06] md:text-[clamp(3rem,5vw,4.6rem)]">{t("hero.title")}</h1>
          <div className="flex flex-col items-start gap-5 lg:pb-2">
            <p className="max-w-[46ch] text-base text-pretty sm:text-lg lg:text-base">{t("hero.subtitle")}</p>
            <ButtonLink href="/register?role=teacher" variant="outline" size="lg" className="border-2 border-foreground bg-transparent hover:bg-foreground hover:text-primary-foreground">{t("hero.teach")}</ButtonLink>
          </div>
        </div>
        <form action="/classes" role="search" className="mt-7 grid grid-cols-1 gap-3 rounded-3xl bg-card p-4 shadow-[0_30px_50px_-30px_oklch(0.24_0.085_8/0.7)] sm:grid-cols-2 sm:p-5 lg:grid-cols-[1fr_1fr_auto] lg:items-end">
            <Field className="min-w-0 gap-1.5">
              <FieldLabel htmlFor="home-subject">{tc("subject")}</FieldLabel>
              <OptionSelect id="home-subject" name="subject" defaultValue="" options={[any, ...SUBJECTS.map((s) => ({ value: s as string, label: cat(`subjects.${s}`) }))]} />
            </Field>
            <Field className="min-w-0 gap-1.5">
              <FieldLabel htmlFor="home-level">{tc("level")}</FieldLabel>
              <OptionSelect id="home-level" name="level" defaultValue="" options={[any, ...LEVELS.map((l) => ({ value: l as string, label: cat(`levels.${l}`) }))]} />
            </Field>
            <Button type="submit" size="lg" className="h-12 sm:col-span-2 lg:col-span-1 lg:px-10"><Search aria-hidden />{t("hero.browse")}</Button>
          </form>
      </section>

      <SubjectEntry />
      <AbiturientEntry open={data.abiturientOpen} />

      <div className="on-white">
        {data.featured.length > 0 && (
          <section aria-labelledby="home-featured" className="mx-auto max-w-7xl px-4 pt-16 sm:px-6 sm:pt-24">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <h2 id="home-featured" className="text-4xl">{t("featured.title")}</h2>
              <ButtonLink href="/classes" variant="outline" size="lg">
                {t("featured.all", { count: data.totalOpen })}
                <ArrowRight aria-hidden />
              </ButtonLink>
            </div>
            <div className="mt-7 grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
              {data.featured.map((c) => (
                <ClassCard key={c.id} cover={<SubjectArt subject={c.subject} />} c={c} teacher={data.teachers.get(c.teacherId)} sponsors={data.sponsorsByTeacher.get(c.teacherId) ?? []} />
              ))}
            </div>
          </section>
        )}
        <section aria-labelledby="home-week" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24">
          <h2 id="home-week" className="text-4xl">{t("timetable.title")}</h2>
          <p className="mt-2 text-lg text-muted-foreground">{t("timetable.hint")}</p>
          <div className="rise mt-8"><WeekTimetable blocks={data.blocks} /></div>
        </section>
      </div>

      <HowItWorks />
      <SponsorStrip sponsors={data.sponsors} />
      <TeacherCta />
    </div>
  );
}
