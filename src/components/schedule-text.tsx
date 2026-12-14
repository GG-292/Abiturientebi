import { getTranslations } from "next-intl/server";
import type { Weekday } from "@/lib/catalog";

export async function ScheduleText({ slots }: { slots: { day: Weekday; start: string; end: string }[] }) {
  const cat = await getTranslations("catalog");
  return (
    <span className="tabular-nums">
      {slots.map((s, i) => (
        <span key={i}>
          {i > 0 && ", "}
          {cat(`daysShort.${s.day}`)} {s.start}–{s.end}
        </span>
      ))}
    </span>
  );
}
