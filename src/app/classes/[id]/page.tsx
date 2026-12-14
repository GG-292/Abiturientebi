import Link from "next/link";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { getCurrentUser } from "@/lib/auth/session";
import { canSeePrivate, getClassById, getSponsorsByTeacher, getTeacherSummaries, getUserStatus, toClassView } from "@/lib/classes";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { SeatMeter } from "@/components/seat-meter";
import { SponsorBadges } from "@/components/sponsor-badges";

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
  const [t, st, cat, teachers, sponsors] = await Promise.all([
    getTranslations("classes"),
    getTranslations("dashboard.teacher.status"),
    getTranslations("catalog"),
    getTeacherSummaries([c.teacherId]),
    getSponsorsByTeacher([c.teacherId]),
  ]);
  const teacher = teachers.get(c.teacherId);
  const full = c.activeCount >= c.capacity;

  return (
    <article className="mx-auto grid max-w-6xl gap-8 px-4 py-10 lg:grid-cols-[1fr_320px]">
      <div className="flex flex-col gap-6">
        <header className="flex flex-col gap-3">
          <div className="flex flex-wrap gap-1.5">
            <Badge variant="secondary">{cat(`subjects.${c.subject}`)}</Badge>
            <Badge variant="outline">{cat(`levels.${c.targetLevel}`)}</Badge>
            <Badge variant="outline">{cat(`formats.${c.format}`)}{c.format === "offline" && c.city ? ` · ${c.city}` : ""}</Badge>
            {c.status !== "active" && <Badge variant="destructive">{st(c.status)}</Badge>}
          </div>
          <h1 className="text-3xl font-semibold tracking-tight text-balance">{c.title}</h1>
          {teacher && (
            <div className="flex flex-col gap-2">
              <p className="text-muted-foreground">
                {teacher.name}
                {teacher.ratingCount > 0 && <> · ★ {teacher.ratingAvg.toFixed(1)} ({teacher.ratingCount})</>}
              </p>
              <SponsorBadges sponsors={sponsors.get(c.teacherId) ?? []} />
            </div>
          )}
        </header>

        {c.description && <p className="whitespace-pre-line text-pretty">{c.description}</p>}

        <section className="flex flex-col gap-3">
          <h2 className="text-lg font-semibold">{t("schedule")}</h2>
          <p className="text-sm text-muted-foreground tabular-nums">{t("dates", { start: c.startDate, end: c.endDate })}</p>
          <ul className="flex flex-col gap-1 text-sm">
            {c.slots.map((s, i) => (
              <li key={i} className="tabular-nums">{cat(`days.${s.day}`)} · {s.start}–{s.end}</li>
            ))}
          </ul>
        </section>

        <section className="flex flex-col gap-3">
          <div className="flex items-baseline justify-between">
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
                    <span className="w-6 text-right text-muted-foreground tabular-nums">{i + 1}.</span>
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
        <p className="text-2xl font-semibold">{c.pricePerMonth > 0 ? t("pricePerMonth", { price: c.pricePerMonth }) : t("free")}</p>
        <SeatMeter active={c.activeCount} capacity={c.capacity} />
        {(c.address || c.meetingInfo) && (
          <div className="rounded-md bg-muted p-3 text-sm">
            <p className="font-medium">{c.format === "online" ? t("meetingInfo") : t("address")}</p>
            <p className="break-words">{c.format === "online" ? c.meetingInfo : c.address}</p>
          </div>
        )}
        {isOwner ? (
          <Link href={`/dashboard/teacher/classes/${c.id}/edit`} className={buttonVariants({ variant: "outline" })}>{t("editClass")}</Link>
        ) : !user ? (
          <Link href={`/login?next=/classes/${c.id}`} className={buttonVariants()}>{t("loginToApply")}</Link>
        ) : user.role === "student" ? (
          // Applications ship in the next step; button reserved here.
          <Button disabled>{full ? t("joinWaitlist") : t("applyCta")} · {t("soon")}</Button>
        ) : null}
        {!c.address && !c.meetingInfo && !isOwner && <p className="text-xs text-muted-foreground">{t("privateAfterApproval")}</p>}
      </aside>
    </article>
  );
}
