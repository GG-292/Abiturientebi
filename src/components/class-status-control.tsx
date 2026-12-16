"use client";
import { useTransition } from "react";
import { useTranslations } from "next-intl";
import { setClassStatus } from "@/app/dashboard/teacher/classes/actions";
import { Loader2 } from "lucide-react";
import { NativeSelect } from "@/components/ui/native-select";

const STATUSES = ["active", "hidden", "finished"] as const;

export function ClassStatusControl({ classId, status }: { classId: string; status: (typeof STATUSES)[number] }) {
  const t = useTranslations("dashboard.teacher");
  const [pending, start] = useTransition();
  return (
    <label className="flex items-center gap-2 text-sm">
      <span className="text-muted-foreground">{t("statusLabel")}</span>
      <NativeSelect
        className="h-8 w-auto"
        value={status}
        disabled={pending}
        onChange={(e) => {
          const next = e.target.value as (typeof STATUSES)[number];
          start(() => setClassStatus(classId, next));
        }}
      >
        {STATUSES.map((s) => <option key={s} value={s}>{t(`status.${s}`)}</option>)}
      </NativeSelect>
      {pending && <Loader2 className="size-3.5 animate-spin text-muted-foreground" aria-hidden />}
    </label>
  );
}
