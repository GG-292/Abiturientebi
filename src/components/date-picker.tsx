"use client";
import { useState } from "react";
import { useLocale } from "next-intl";
import { CalendarDays } from "lucide-react";
import { enUS, ka } from "react-day-picker/locale";
import { formatDay } from "@/lib/format";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

/** Local calendar day <-> "YYYY-MM-DD". toISOString() would shift the day in Georgia (UTC+4). */
const toYmd = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const fromYmd = (s?: string) => (s ? new Date(`${s}T00:00:00`) : undefined);

export function DatePicker({
  id,
  label,
  value,
  min,
  placeholder,
  onChange,
  ...aria
}: {
  id: string;
  /** Same text as the visible label; the picked date is appended for screen readers. */
  label: string;
  value: string;
  min?: string;
  placeholder: string;
  onChange: (ymd: string) => void;
  "aria-invalid"?: boolean;
}) {
  const locale = useLocale();
  const [open, setOpen] = useState(false);
  const selected = fromYmd(value);
  const text = value ? formatDay(value, locale, true) : placeholder;
  const minDate = fromYmd(min);
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={
          <Button
            id={id}
            aria-label={`${label}: ${text}`}
            variant="outline"
            className={cn("h-12 w-full justify-start border-input bg-card px-4 font-normal tabular-nums", !value && "text-muted-foreground")}
            {...aria}
          />
        }
      >
        <CalendarDays aria-hidden className="text-muted-foreground" />
        {text}
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align="start">
        <Calendar
          mode="single"
          locale={locale === "ka" ? ka : enUS}
          weekStartsOn={1}
          selected={selected}
          defaultMonth={selected ?? minDate}
          disabled={minDate && { before: minDate }}
          onSelect={(d) => {
            if (!d) return;
            onChange(toYmd(d));
            setOpen(false);
          }}
        />
      </PopoverContent>
    </Popover>
  );
}
