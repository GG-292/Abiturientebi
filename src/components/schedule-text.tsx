import { getTranslations } from "next-intl/server";
import type { Weekday } from "@/lib/catalog";

/** "ორშ 18:00–19:30, ოთხ 18:00–19:30". A slot never breaks between its day and time. */
export async function ScheduleText({ slots }: { slots: { day: Weekday; start: string; end: string }[] }) {
  const cat = await getTranslations("catalog");
  return (
    <span className="tabular-nums">
      {slots.map((s, i) => (
        <span key={i}>
          {i > 0 && ", "}
          <span className="inline-block whitespace-nowrap">
            {cat(`daysShort.${s.day}`)}&nbsp;{s.start}–{s.end}
          </span>
        </span>
      ))}
    </span>
  );
}
