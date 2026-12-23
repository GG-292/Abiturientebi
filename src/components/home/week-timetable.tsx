import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { SUBJECT_INK, WEEKDAYS } from "@/lib/catalog";
import { cn } from "@/lib/utils";
import type { TimetableBlock } from "@/lib/home";
import { CalendarDays } from "lucide-react";
import { Card } from "@/components/ui/card";
import { ButtonLink } from "@/components/ui/button-link";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";

// One hour = two notebook squares, so blocks sit on the ruling.
const HOUR_PX = 56;
const PHONE_MAX = 6;
const SQUARE = `${HOUR_PX / 2}px ${HOUR_PX / 2}px`;

const tint = (ink: string, pct: number) => `color-mix(in oklch, ${ink} ${pct}%, white)`;

/** Weekly timetable of real open groups: grid on md+, day agenda on phones. */
export async function WeekTimetable({ blocks }: { blocks: TimetableBlock[] }) {
  const [t, cat] = await Promise.all([getTranslations("home"), getTranslations("catalog")]);

  if (!blocks.length) {
    return (
      <Empty>
        <EmptyHeader>
          <EmptyMedia variant="icon"><CalendarDays aria-hidden /></EmptyMedia>
          <EmptyTitle>{t("timetable.emptyTitle")}</EmptyTitle>
          <EmptyDescription className="text-base">{t("timetable.emptyBody")}</EmptyDescription>
        </EmptyHeader>
      </Empty>
    );
  }

  const startHour = Math.floor(Math.min(...blocks.map((b) => b.from)) / 60);
  const endHour = Math.max(startHour + 3, Math.ceil(Math.max(...blocks.map((b) => b.to)) / 60));
  const hours = Array.from({ length: endHour - startHour }, (_, i) => startHour + i);
  const height = hours.length * HOUR_PX;
  const dayIndex = (d: string) => WEEKDAYS.indexOf(d as (typeof WEEKDAYS)[number]);
  const phoneBlocks = [...blocks].sort((a, b) => dayIndex(a.day) - dayIndex(b.day) || a.from - b.from).slice(0, PHONE_MAX);
  const hiddenOnPhone = blocks.length - phoneBlocks.length;
  const place = (b: TimetableBlock) => (b.online ? cat("formats.online") : b.place ? cat(`cities.${b.place}`) : "");
  const label = (b: TimetableBlock) =>
    `${b.title}, ${cat(`days.${b.day}`)} ${b.start}–${b.end}${place(b) ? `, ${place(b)}` : ""}`;

  return (
    <Card className="gap-0 py-0 text-foreground shadow-[0_1px_2px_oklch(0.36_0.12_262/0.06),0_8px_24px_-12px_oklch(0.36_0.12_262/0.18)]">
      {/* md+: week grid */}
      <div className="hidden md:block">
        <div className="grid grid-cols-[4rem_repeat(7,minmax(0,1fr))] border-b bg-card text-sm font-medium text-muted-foreground">
          <span />
          {WEEKDAYS.map((d) => (
            <span key={d} className="border-l py-3 text-center">{cat(`daysShort.${d}`)}</span>
          ))}
        </div>
        <div className="bg-grid-paper grid grid-cols-[4rem_repeat(7,minmax(0,1fr))]" style={{ backgroundSize: SQUARE }}>
          <div className="relative" style={{ height }}>
            {hours.map((h, i) => (
              <span
                key={h}
                className="absolute right-2 -translate-y-1/2 text-xs tabular-nums text-muted-foreground first:translate-y-0"
                style={{ top: i * HOUR_PX + (i === 0 ? 3 : 0) }}
              >
                {h}:00
              </span>
            ))}
          </div>
          {WEEKDAYS.map((d) => (
            <div key={d} className="relative border-l" style={{ height }}>
              {blocks
                .filter((b) => b.day === d)
                .map((b) => {
                  const ink = SUBJECT_INK[b.subject];
                  const top = ((b.from - startHour * 60) / 60) * HOUR_PX;
                  const h = ((b.to - b.from) / 60) * HOUR_PX;
                  return (
                    <Link
                      key={`${b.classId}-${b.day}-${b.start}`}
                      href={`/classes/${b.classId}`}
                      aria-label={label(b)}
                      title={label(b)}
                      className={cn("absolute overflow-hidden rounded-md border py-2 text-xs leading-snug text-foreground transition-[box-shadow,transform] duration-150 ease-out hover:z-10 hover:-translate-y-px hover:shadow-md focus-visible:z-10 focus-visible:outline-2", b.lanes > 1 ? "px-1.5" : "px-2.5")}
                      style={{
                        top: top + 1,
                        height: h - 2,
                        left: `calc(${(b.lane / b.lanes) * 100}% + 3px)`,
                        width: `calc(${100 / b.lanes}% - 6px)`,
                        background: tint(ink, 13),
                        borderColor: tint(ink, 45),
                      }}
                    >
                      <span className="flex items-center gap-1.5">
                        {b.lanes === 1 && <span aria-hidden className="size-2 shrink-0 rounded-full" style={{ background: ink }} />}
                        <span className="truncate font-semibold">{cat(`subjects.${b.subject}`)}</span>
                      </span>
                      {b.lanes > 1 ? (
                        // half-width lane: stack times instead of cutting them off; place stays in aria-label/title
                        <span className="block tabular-nums text-muted-foreground">{b.start}<br />{b.end}</span>
                      ) : (
                        <>
                          <span className="block truncate tabular-nums text-muted-foreground">{b.start}–{b.end}</span>
                          <span className="block truncate text-muted-foreground">{place(b)}</span>
                        </>
                      )}
                    </Link>
                  );
                })}
            </div>
          ))}
        </div>
      </div>

      {/* phones: day agenda, capped so the page reaches the groups quickly */}
      <ol className="bg-grid-paper divide-y md:hidden">
        {WEEKDAYS.filter((d) => phoneBlocks.some((b) => b.day === d)).map((d) => (
          <li key={d} className="grid grid-cols-[3.5rem_minmax(0,1fr)] gap-2 px-4 py-3">
            <span className="pt-4 text-sm font-semibold text-muted-foreground">{cat(`daysShort.${d}`)}</span>
            <ul className="flex flex-col gap-2">
              {phoneBlocks
                .filter((b) => b.day === d)
                .map((b) => {
                  const ink = SUBJECT_INK[b.subject];
                  return (
                    <li key={`${b.classId}-${b.start}`}>
                      <Link
                        href={`/classes/${b.classId}`}
                        aria-label={label(b)}
                        className="flex min-h-15 items-center gap-3 rounded-md border px-3.5 py-2.5 text-base active:translate-y-px"
                        style={{ background: tint(ink, 11), borderColor: tint(ink, 40) }}
                      >
                        <span aria-hidden className="size-2.5 shrink-0 rounded-full" style={{ background: ink }} />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate font-medium">{cat(`subjects.${b.subject}`)}</span>
                          <span className="block truncate text-sm tabular-nums text-muted-foreground">{b.start}–{b.end} · {place(b)}</span>
                        </span>
                      </Link>
                    </li>
                  );
                })}
            </ul>
          </li>
        ))}
      </ol>
      {hiddenOnPhone > 0 && (
        <ButtonLink href="/classes" variant="ghost" className="h-auto min-h-14 rounded-none border-t border-t-border whitespace-normal py-3 text-primary md:hidden">
          {t("timetable.more", { count: hiddenOnPhone })}
        </ButtonLink>
      )}
    </Card>
  );
}
