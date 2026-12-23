"use client";
import { useOptimistic, useTransition } from "react";
import { useTranslations } from "next-intl";
import { ChevronRight } from "lucide-react";
import { toggleTopic } from "@/app/dashboard/teacher/classes/actions";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";

type Topic = { id: string; title: string; done: boolean };

/** Teacher marks syllabus topics done; progress updates optimistically. */
export function TopicChecklist({ classId, topics, progress }: { classId: string; topics: Topic[]; progress: number }) {
  const t = useTranslations("classes");
  const [, start] = useTransition();
  const [items, setItem] = useOptimistic(topics, (cur, upd: { id: string; done: boolean }) =>
    cur.map((x) => (x.id === upd.id ? { ...x, done: upd.done } : x)),
  );
  if (!topics.length) return <p className="text-sm text-muted-foreground">{t("noTopics")}</p>;
  const done = items.filter((x) => x.done).length;
  const pct = items.length ? Math.round((done / items.length) * 100) : progress;
  return (
    <Collapsible className="rounded-lg border">
      <CollapsibleTrigger render={<Button variant="ghost" size="lg" className="group w-full justify-start gap-3 px-4 text-sm" />}>
        <ChevronRight className="text-muted-foreground transition-transform group-aria-expanded:rotate-90" aria-hidden />
        {t("progress")}
        <span className="ml-auto flex items-center gap-3">
          <Progress value={pct} aria-label={t("progress")} className="w-20 sm:w-32" />
          <span className="w-12 text-right font-semibold tabular-nums">{pct}%</span>
        </span>
      </CollapsibleTrigger>
      <CollapsibleContent>
        <ul className="flex flex-col border-t px-4 py-2">
          {items.map((tp) => (
            <li key={tp.id}>
              <Label className="min-h-12 cursor-pointer gap-3 py-2 leading-snug font-normal">
                <Checkbox
                  checked={tp.done}
                  onCheckedChange={(next) => {
                    start(async () => {
                      setItem({ id: tp.id, done: next });
                      await toggleTopic(classId, tp.id, next);
                    });
                  }}
                />
                <span className={tp.done ? "text-muted-foreground line-through" : ""}>{tp.title}</span>
              </Label>
            </li>
          ))}
        </ul>
      </CollapsibleContent>
    </Collapsible>
  );
}
