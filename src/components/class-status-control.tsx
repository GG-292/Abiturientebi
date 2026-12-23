"use client";
import { useId, useTransition } from "react";
import { useTranslations } from "next-intl";
import { setClassStatus } from "@/app/dashboard/teacher/classes/actions";
import { OptionSelect } from "@/components/option-select";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";

const STATUSES = ["active", "hidden", "finished"] as const;

export function ClassStatusControl({ classId, status }: { classId: string; status: (typeof STATUSES)[number] }) {
  const t = useTranslations("dashboard.teacher");
  const id = useId();
  const [pending, start] = useTransition();
  return (
    <div className="flex items-center gap-3">
      <Label htmlFor={id} className="font-normal text-muted-foreground">{t("statusLabel")}</Label>
      <OptionSelect
        id={id}
        className="w-44"
        value={status}
        disabled={pending}
        onValueChange={(next) => start(() => setClassStatus(classId, next))}
        options={STATUSES.map((s) => ({ value: s, label: t(`status.${s}`) }))}
      />
      {pending && <Spinner aria-hidden className="text-muted-foreground" />}
    </div>
  );
}
