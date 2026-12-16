import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { SUBJECT_INK, WEEKDAYS } from "@/lib/catalog";
import type { TimetableBlock } from "@/lib/home";

// One hour = two notebook squares, so blocks sit on the ruling.
const HOUR_PX = 40;
const PHONE_MAX = 6;
const SQUARE = `${HOUR_PX / 2}px ${HOUR_PX / 2}px`;

const tint = (ink: string, pct: number) => `color-mix(in oklch, ${ink} ${pct}%, white)`;

/** Weekly timetable of real open groups: grid on md+, day agenda on phones. */
export async function WeekTimetable({ blocks }: { blocks: TimetableBlock[] }) {
  const [t, cat] = await Promise.all([getTranslations("home"), getTranslations("catalog")]);

  if (!blocks.length) {
    return (
      <div className="rounded-lg border bg-card px-5 py-12 text-center">
        <p className="font-medium">{t("timetable.emptyTitle")}</p>
        <p className="mt-1 text-sm text-muted-foreground">{t("timetable.emptyBody")}</p>
      </div>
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
    <div className="overflow-hidden rounded-lg border bg-card shadow-[0_1px_2px_oklch(0.36_0.12_262/0.06),0_8px_24px_-12px_oklch(0.36_0.12_262/0.18)]">
      {/* md+: week grid */}
      <div className="hidden md:block">
        <div className="grid grid-cols-[3rem_repeat(7,minmax(0,1fr))] border-b bg-card text-xs font-medium text-muted-foreground">
          <span />
          {WEEKDAYS.map((d) => (
            <span key={d} className="border-l py-2 text-center">{cat(`daysShort.${d}`)}</span>
          ))}
        </div>
        <div className="bg-grid-paper grid grid-cols-[3rem_repeat(7,minmax(0,1fr))]" style={{ backgroundSize: SQUARE }}>
          <div className="relative" style={{ height }}>
            {hours.map((h, i) => (
              <span
                key={h}
                className="absolute right-1.5 -translate-y-1/2 text-[11px] tabular-nums text-muted-foreground first:translate-y-0"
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
                      className="absolute overflow-hidden rounded-md border px-1.5 py-1 text-xs leading-tight text-foreground transition-[box-shadow,transform] duration-150 ease-out hover:z-10 hover:-translate-y-px hover:shadow-md focus-visible:z-10 focus-visible:outline-2"
                      style={{
                        top: top + 1,
                        height: h - 2,
                        left: `calc(${(b.lane / b.lanes) * 100}% + 3px)`,
                        width: `calc(${100 / b.lanes}% - 6px)`,
                        background: tint(ink, 13),
                        borderColor: tint(ink, 45),
                      }}
                    >
                      <span className="flex items-center gap-1">
                        <span aria-hidden className="size-1.5 shrink-0 rounded-full" style={{ background: ink }} />
                        <span className={b.lanes > 1 ? "min-w-0 font-semibold break-words" : "truncate font-semibold"}>{cat(`subjects.${b.subject}`)}</span>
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
          <li key={d} className="grid grid-cols-[3.25rem_minmax(0,1fr)] gap-2 px-3 py-2.5">
            <span className="pt-2 text-xs font-semibold text-muted-foreground">{cat(`daysShort.${d}`)}</span>
            <ul className="flex flex-col gap-1.5">
              {phoneBlocks
                .filter((b) => b.day === d)
                .map((b) => {
                  const ink = SUBJECT_INK[b.subject];
                  return (
                    <li key={`${b.classId}-${b.start}`}>
                      <Link
                        href={`/classes/${b.classId}`}
                        aria-label={label(b)}
                        className="flex min-h-11 items-center gap-2.5 rounded-md border px-2.5 py-1.5 text-sm active:translate-y-px"
                        style={{ background: tint(ink, 11), borderColor: tint(ink, 40) }}
                      >
                        <span className="w-[5.6rem] shrink-0 text-xs tabular-nums text-muted-foreground">{b.start}–{b.end}</span>
                        <span aria-hidden className="size-2 shrink-0 rounded-full" style={{ background: ink }} />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate font-medium">{cat(`subjects.${b.subject}`)}</span>
                          <span className="block truncate text-xs text-muted-foreground">{place(b)}</span>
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
        <Link href="/classes" className="flex items-center justify-center border-t px-3 py-3 text-sm font-medium text-primary md:hidden">
          {t("timetable.more", { count: hiddenOnPhone })}
        </Link>
      )}
    </div>
  );
}
