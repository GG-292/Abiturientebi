import { SUBJECT_INK, type Subject } from "@/lib/catalog";

export function SubjectDot({ subject }: { subject: Subject }) {
  return <span aria-hidden className="inline-block size-2.5 shrink-0 rounded-full" style={{ background: SUBJECT_INK[subject] }} />;
}
