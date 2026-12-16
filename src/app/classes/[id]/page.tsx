import Link from "next/link";
import { notFound } from "next/navigation";
import { getLocale, getTranslations } from "next-intl/server";
import { BadgeCheck, CalendarDays, MapPin, Star, Wallet } from "lucide-react";
import { getCurrentUser } from "@/lib/auth/session";
import { canSeePrivate, getClassById, getSponsorsByTeacher, getTeacherSummaries, getUserStatus, toClassView } from "@/lib/classes";
import { formatDateRange, formatPrice, glueDash } from "@/lib/format";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { SeatMeter } from "@/components/seat-meter";
import { SponsorBadges } from "@/components/sponsor-badges";
import { SubjectDot } from "@/components/classes/subject-dot";
import { cityLabel } from "@/components/classes/labels";
import { cn } from "@/lib/utils";

export default async function ClassPage({ params }: PageProps<"/classes/[id]">) {
  const { id } = await params;
  const [doc, user] = await Promise.all([getClassById(id), getCurrentUser()]);
  if (!doc) notFound();

  const isOwner = user?.id === String(doc.teacherId);
  const isAdmin = user?.role === "admin";
  const teacherStatus = await getUserStatus(String(doc.teacherId));
  // Non-public classes/teachers are visible only to the owner and admins.
  if ((doc.status !== "active" || teacherStatus !== "active") && !isOwner && !isAdmin) notFound();

  const c = toClassView(doc, await canSeePrivate(doc, user));
  const [t, st, cat, locale, teachers, sponsors] = await Promise.all([
    getTranslations("classes"),
    getTranslations("dashboard.teacher.status"),
    getTranslations("catalog"),
    getLocale(),
    getTeacherSummaries([c.teacherId]),
    getSponsorsByTeacher([c.teacherId]),
  ]);
  const teacher = teachers.get(c.teacherId);
  const full = c.activeCount >= c.capacity;
  const seatsLeft = Math.max(0, c.capacity - c.activeCount);
  const price = c.pricePerMonth > 0 ? t("pricePerMonth", { price: formatPrice(c.pricePerMonth) }) : t("free");

  // One action, rendered in the desktop side card and the phone bottom bar.
  const cta = (className?: string) =>
    isOwner ? (
      <Link href={`/dashboard/teacher/classes/${c.id}/edit`} className={cn(buttonVariants({ variant: "outline", size: "lg" }), className)}>{t("editClass")}</Link>
    ) : !user ? (
      <Link href={`/login?next=/classes/${c.id}`} className={cn(buttonVariants({ size: "lg" }), className)}>
        {full ? t("loginToJoinWaitlist") : t("loginToApply")} · {t("soon")}
      </Link>
    ) : user.role === "student" ? (
      // Applications ship in the next step; button reserved here.
      <Button disabled size="lg" className={className}>{full ? t("joinWaitlist") : t("applyCta")} · {t("soon")}</Button>
    ) : null;

  return (
    <article className="mx-auto grid max-w-6xl gap-8 px-4 pt-8 pb-28 sm:pt-10 lg:grid-cols-[1fr_320px] lg:pb-10">
      <div className="flex min-w-0 flex-col gap-8">
        <header className="flex flex-col gap-3">
          <div className="flex flex-wrap gap-1.5">
            <Badge variant="secondary" className="gap-1.5"><SubjectDot subject={c.subject} />{cat(`subjects.${c.subject}`)}</Badge>
            <Badge variant="outline">{cat(`levels.${c.targetLevel}`)}</Badge>
            <Badge variant="outline">{cat(`formats.${c.format}`)}{c.format === "offline" && c.city ? ` · ${cityLabel(cat, c.city)}` : ""}</Badge>
            {c.status !== "active" && <Badge variant="outline" className="border-dashed bg-muted text-muted-foreground">{st(c.status)}</Badge>}
          </div>
          <h1 className="text-3xl font-semibold tracking-tight text-balance">{glueDash(c.title)}</h1>
          {teacher && (
            <div className="flex flex-col gap-2">
              <p className="flex flex-wrap items-center gap-x-1.5 gap-y-1">
                <span className="font-medium">{teacher.name}</span>
                <span className="inline-flex items-center gap-1 text-sm text-muted-foreground">
                  <BadgeCheck aria-hidden className="size-4 text-primary" />
                  {t("verifiedTeacher")}
                </span>
                {teacher.ratingCount > 0 && (
                  <span className="inline-flex items-center gap-1 text-sm text-muted-foreground tabular-nums">
                    <span aria-hidden>·</span>
                    <Star aria-hidden className="size-3.5 fill-current" />
                    <span className="sr-only">{t("rating", { avg: teacher.ratingAvg.toFixed(1), count: teacher.ratingCount })}</span>
                    <span aria-hidden>{teacher.ratingAvg.toFixed(1)} ({teacher.ratingCount})</span>
                  </span>
                )}
                {teacher.city && (
                  <span className="inline-flex items-center gap-1 text-sm text-muted-foreground">
                    <span aria-hidden>·</span>
                    <MapPin aria-hidden className="size-3.5" />
                    {cityLabel(cat, teacher.city)}
                  </span>
                )}
              </p>
              {teacher.bio && <p className="max-w-[65ch] text-sm text-pretty text-muted-foreground">{teacher.bio}</p>}
              <SponsorBadges sponsors={sponsors.get(c.teacherId) ?? []} />
            </div>
          )}
        </header>

        {c.description && <p className="max-w-[70ch] whitespace-pre-line text-pretty">{c.description}</p>}

        <section className="flex flex-col gap-3">
          <h2 className="text-lg font-semibold">{t("schedule")}</h2>
          <p className="inline-flex items-center gap-2 text-sm text-muted-foreground tabular-nums">
            <CalendarDays aria-hidden className="size-4" />
            {formatDateRange(c.startDate, c.endDate, locale)}
          </p>
          <ul className="flex flex-col gap-1 text-sm">
            {c.slots.map((s, i) => (
              <li key={i} className="tabular-nums">
                <span className="inline-block min-w-28 font-medium whitespace-nowrap">{cat(`days.${s.day}`)}</span>{" "}
                <span className="whitespace-nowrap">{s.start}–{s.end}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="flex flex-col gap-3">
          <div className="flex items-baseline justify-between gap-3">
            <h2 className="text-lg font-semibold">{t("syllabus")}</h2>
            {c.topics.length > 0 && <span className="text-sm text-muted-foreground tabular-nums">{t("progress")}: {c.progress}%</span>}
          </div>
          {c.topics.length === 0 ? (
            <p className="text-sm text-muted-foreground">{t("noTopics")}</p>
          ) : (
            <>
              <div className="h-1.5 rounded-full bg-muted" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={c.progress} aria-label={t("progress")}>
                <div className="h-full rounded-full bg-primary" style={{ width: `${c.progress}%` }} />
              </div>
              <ol className="flex flex-col gap-1 text-sm">
                {c.topics.map((tp, i) => (
                  <li key={tp.id} className="flex gap-2">
                    <span className="w-6 shrink-0 text-right text-muted-foreground tabular-nums">{i + 1}.</span>
                    <span className={tp.done ? "text-muted-foreground line-through" : ""}>{tp.title}</span>
                    {tp.done && <span className="sr-only">({t("done")})</span>}
                  </li>
                ))}
              </ol>
            </>
          )}
        </section>
      </div>

      <aside className="flex h-fit flex-col gap-4 rounded-lg border p-5 lg:sticky lg:top-6">
        <div className="flex flex-col gap-1">
          <p className="text-2xl font-semibold tabular-nums">{price}</p>
          <p className="flex items-start gap-1.5 text-xs text-muted-foreground">
            <Wallet aria-hidden className="mt-px size-3.5 shrink-0" />
            {t("paymentNote")}
          </p>
        </div>
        <SeatMeter active={c.activeCount} capacity={c.capacity} />
        {(c.address || c.meetingInfo) && (
          <div className="rounded-md bg-muted p-3 text-sm">
            <p className="font-medium">{c.format === "online" ? t("meetingInfo") : t("address")}</p>
            <p className="break-words">{c.format === "online" ? c.meetingInfo : c.address}</p>
          </div>
        )}
        {cta("w-full")}
        {!c.address && !c.meetingInfo && !isOwner && <p className="text-xs text-muted-foreground">{t("privateAfterApproval")}</p>}
      </aside>

      {/* Phone: keep the decision in reach while reading the syllabus. */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t bg-background/95 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-sm lg:hidden">
        <div className="mx-auto flex max-w-6xl items-center gap-3">
          <div className="min-w-0 flex-1">
            <p className="font-semibold whitespace-nowrap tabular-nums">{price}</p>
            <p className={cn("text-xs leading-tight tabular-nums", full ? "font-medium text-warning-foreground" : "text-muted-foreground")}>
              {full ? t("fullWaitlist") : t("seatsLeft", { count: seatsLeft })}
            </p>
          </div>
          {cta("h-auto min-h-10 max-w-[62%] shrink-0 whitespace-normal py-2 text-center leading-tight")}
        </div>
      </div>
    </article>
  );
}
