import { notFound } from "next/navigation";
import { getLocale, getTranslations } from "next-intl/server";
import { BadgeCheck, CalendarDays, Check, MapPin, Star, Wallet } from "lucide-react";
import { getCurrentUser } from "@/lib/auth/session";
import { canSeePrivate, getClassById, getSponsorsByTeacher, getTeacherSummaries, getUserStatus, toClassView } from "@/lib/classes";
import { formatDateRange, formatPrice, glueDash, initials } from "@/lib/format";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { imageVariant } from "@/lib/image-url";
import { Button } from "@/components/ui/button";
import { ButtonLink } from "@/components/ui/button-link";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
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
      <ButtonLink href={`/dashboard/teacher/classes/${c.id}/edit`} variant="outline" size="lg" className={className}>{t("editClass")}</ButtonLink>
    ) : !user ? (
      <ButtonLink href={`/login?next=/classes/${c.id}`} size="lg" className={className}>
        {full ? t("loginToJoinWaitlist") : t("loginToApply")} · {t("soon")}
      </ButtonLink>
    ) : user.role === "student" ? (
      // Applications ship in the next step; button reserved here.
      <Button disabled size="lg" className={className}>{full ? t("joinWaitlist") : t("applyCta")} · {t("soon")}</Button>
    ) : null;

  return (
    <article className="mx-auto grid max-w-7xl gap-10 px-4 pt-10 pb-36 sm:px-6 sm:pt-14 lg:grid-cols-[minmax(0,1fr)_25rem] lg:pb-20">
      <div className="flex min-w-0 flex-col gap-10">
        <header className="flex flex-col gap-5">
          <div className="flex flex-wrap gap-2">
            <Badge variant="secondary" className="gap-2"><SubjectDot subject={c.subject} />{cat(`subjects.${c.subject}`)}</Badge>
            <Badge variant="outline">{cat(`levels.${c.targetLevel}`)}</Badge>
            <Badge variant="outline">{cat(`formats.${c.format}`)}{c.format === "offline" && c.city ? ` · ${cityLabel(cat, c.city)}` : ""}</Badge>
            {c.status !== "active" && <Badge variant="outline" className="border-dashed bg-muted text-muted-foreground">{st(c.status)}</Badge>}
          </div>
          <h1 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">{glueDash(c.title)}</h1>
          {teacher && (
            <div className="flex flex-col gap-4">
              <div className="flex items-center gap-4">
                <Avatar size="lg" aria-hidden>
                  {teacher.avatarUrl && <AvatarImage src={imageVariant(teacher.avatarUrl, 128)} alt="" />}
                  <AvatarFallback className="text-lg">{initials(teacher.name)}</AvatarFallback>
                </Avatar>
                <div className="min-w-0">
                  <p className="text-lg font-semibold">{teacher.name}</p>
                  <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-base text-muted-foreground">
                    <span className="inline-flex items-center gap-1.5">
                      <BadgeCheck aria-hidden className="size-5 text-primary" />
                      {t("verifiedTeacher")}
                    </span>
                    {teacher.ratingCount > 0 && (
                      <span className="inline-flex items-center gap-1.5 tabular-nums">
                        <Star aria-hidden className="size-4 fill-current" />
                        <span className="sr-only">{t("rating", { avg: teacher.ratingAvg.toFixed(1), count: teacher.ratingCount })}</span>
                        <span aria-hidden>{teacher.ratingAvg.toFixed(1)} ({teacher.ratingCount})</span>
                      </span>
                    )}
                    {teacher.city && (
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin aria-hidden className="size-4" />
                        {cityLabel(cat, teacher.city)}
                      </span>
                    )}
                  </p>
                </div>
              </div>
              {teacher.bio && <p className="max-w-[65ch] text-base text-pretty text-muted-foreground">{teacher.bio}</p>}
              <SponsorBadges sponsors={sponsors.get(c.teacherId) ?? []} />
            </div>
          )}
        </header>

        {c.description && <p className="max-w-[70ch] text-lg whitespace-pre-line text-pretty">{c.description}</p>}

        <Card role="region" aria-labelledby="schedule">
          <CardHeader>
            <h2 id="schedule" className="text-2xl font-semibold">{t("schedule")}</h2>
            <p className="inline-flex items-center gap-2.5 text-base text-muted-foreground tabular-nums">
              <CalendarDays aria-hidden className="size-5" />
              {formatDateRange(c.startDate, c.endDate, locale)}
            </p>
          </CardHeader>
          <CardContent>
            <ul className="flex flex-col divide-y border-t text-lg">
              {c.slots.map((s, i) => (
                <li key={i} className="flex flex-wrap justify-between gap-x-6 py-4 tabular-nums last:pb-0">
                  <span className="font-medium whitespace-nowrap">{cat(`days.${s.day}`)}</span>
                  <span className="whitespace-nowrap">{s.start}–{s.end}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        <Card role="region" aria-labelledby="syllabus">
          <CardHeader>
            <div className="flex flex-wrap items-baseline justify-between gap-3">
              <h2 id="syllabus" className="text-2xl font-semibold">{t("syllabus")}</h2>
              {c.topics.length > 0 && <span className="text-base text-muted-foreground tabular-nums">{t("progress")}: {c.progress}%</span>}
            </div>
          </CardHeader>
          <CardContent>
            {c.topics.length === 0 ? (
              <p className="text-base text-muted-foreground">{t("noTopics")}</p>
            ) : (
              <>
                <Progress value={c.progress} aria-label={t("progress")} />
                <ol className="mt-4 flex flex-col divide-y text-base">
                  {c.topics.map((tp, i) => (
                    <li key={tp.id} className="flex items-start gap-3 py-3.5 last:pb-0">
                      <span className="w-8 shrink-0 text-muted-foreground tabular-nums">{i + 1}.</span>
                      <span className={cn("min-w-0 flex-1", tp.done && "text-muted-foreground line-through")}>{tp.title}</span>
                      {tp.done && (
                        <>
                          <Check aria-hidden className="mt-0.5 size-5 shrink-0 text-success" />
                          <span className="sr-only">({t("done")})</span>
                        </>
                      )}
                    </li>
                  ))}
                </ol>
              </>
            )}
          </CardContent>
        </Card>
      </div>

      <aside className="h-fit lg:sticky lg:top-24">
        <Card>
          <CardContent className="flex flex-col gap-6">
            <div className="flex flex-col gap-3">
              <p className="text-3xl font-semibold tabular-nums">{price}</p>
              <p className="flex items-start gap-2.5 text-sm text-muted-foreground">
                <Wallet aria-hidden className="mt-0.5 size-5 shrink-0" />
                {t("paymentNote")}
              </p>
            </div>
            <SeatMeter active={c.activeCount} capacity={c.capacity} />
            {(c.address || c.meetingInfo) && (
              <Alert role="note" className="bg-muted">
                <AlertTitle>{c.format === "online" ? t("meetingInfo") : t("address")}</AlertTitle>
                <AlertDescription className="break-words text-foreground">{c.format === "online" ? c.meetingInfo : c.address}</AlertDescription>
              </Alert>
            )}
            {cta("h-auto min-h-13 w-full px-5 py-3 text-center whitespace-normal")}
            {!c.address && !c.meetingInfo && !isOwner && <p className="text-sm text-muted-foreground">{t("privateAfterApproval")}</p>}
          </CardContent>
        </Card>
      </aside>

      {/* Phone: keep the decision in reach while reading the syllabus. */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t bg-background/95 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-sm lg:hidden">
        <div className="mx-auto flex max-w-7xl items-center gap-4">
          <div className="min-w-0 flex-1">
            <p className="text-lg font-semibold whitespace-nowrap tabular-nums">{price}</p>
            <p className={cn("text-xs leading-tight tabular-nums", full ? "font-medium text-warning-foreground" : "text-muted-foreground")}>
              {full ? t("fullWaitlist") : t("seatsLeft", { count: seatsLeft })}
            </p>
          </div>
          {cta("h-auto min-h-13 max-w-[60%] shrink px-5 py-2 text-center text-sm leading-tight whitespace-normal")}
        </div>
      </div>
    </article>
  );
}
