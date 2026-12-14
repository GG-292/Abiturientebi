"use client";
import { useOptimistic, useTransition } from "react";
import { useTranslations } from "next-intl";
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
  const pct = Math.round((items.filter((x) => x.done).length / items.length) * 100) || progress;
  return (
    <details className="group">
      <summary className="cursor-pointer text-sm">
        {t("progress")}: <span className="tabular-nums font-medium">{pct}%</span>
      </summary>
      <ul className="mt-2 flex flex-col gap-1">
        {items.map((tp) => (
          <li key={tp.id}>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                className="size-4 accent-primary"
                checked={tp.done}
                onChange={(e) => {
                  const done = e.target.checked;
                  start(async () => {
                    setItem({ id: tp.id, done });
                    await toggleTopic(classId, tp.id, done);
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
