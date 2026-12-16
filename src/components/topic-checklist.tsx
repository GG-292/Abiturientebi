"use client";
import { useOptimistic, useTransition } from "react";
import { useTranslations } from "next-intl";
import { ChevronRight } from "lucide-react";
import { toggleTopic } from "@/app/dashboard/teacher/classes/actions";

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
    <details className="group rounded-lg border">
      <summary className="flex min-h-10 cursor-pointer list-none items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-muted/60 [&::-webkit-details-marker]:hidden">
        <ChevronRight className="size-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-90" aria-hidden />
        <span>{t("progress")}</span>
        <span className="ml-auto flex items-center gap-2">
          <span aria-hidden className="h-1.5 w-16 overflow-hidden rounded-full bg-muted sm:w-24">
            <span className="block h-full rounded-full bg-primary transition-[width]" style={{ width: `${pct}%` }} />
          </span>
          <span className="w-9 text-right font-medium tabular-nums">{pct}%</span>
        </span>
      </summary>
      <ul className="flex flex-col gap-0.5 border-t px-3 py-2">
        {items.map((tp) => (
          <li key={tp.id}>
            <label className="flex min-h-9 cursor-pointer items-center gap-2.5 text-sm">
              <input
                type="checkbox"
                className="size-4 shrink-0 accent-primary"
                checked={tp.done}
                onChange={(e) => {
                  const next = e.target.checked;
                  start(async () => {
                    setItem({ id: tp.id, done: next });
                    await toggleTopic(classId, tp.id, next);
                  });
                }}
              />
              <span className={tp.done ? "text-muted-foreground line-through" : ""}>{tp.title}</span>
            </label>
          </li>
        ))}
      </ul>
    </details>
  );
}
