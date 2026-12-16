import { BadgeCheck } from "lucide-react";

/** All public teachers are admin-approved; this states it as a visible fact. */
export function VerifiedMark({ label, className }: { label: string; className?: string }) {
  return (
    <span title={label} className={`inline-flex shrink-0 text-primary ${className ?? ""}`}>
      <BadgeCheck aria-hidden className="size-4" />
      <span className="sr-only">{label}</span>
    </span>
  );
}
