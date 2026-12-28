import Link from "next/link";
import { Check, Minus } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { Field } from "@/lib/admin/fields";
import type { RefLabels } from "@/lib/admin/data";

const dateFmt = (locale: string) => new Intl.DateTimeFormat(locale === "ka" ? "ka-GE" : "en-GB", { dateStyle: "medium", timeStyle: "short" });

/**
 * One stored value, shown for reading. `compact` is for table cells: long text is cut,
 * JSON is summarised. References link to the referenced document.
 */
export function Value({
  field,
  value,
  labels,
  locale,
  compact = false,
  emptyLabel,
  yes,
  no,
}: {
  field: Field;
  value: unknown;
  labels: RefLabels;
  locale: string;
  compact?: boolean;
  emptyLabel: string;
  yes: string;
  no: string;
}) {
  if (value === undefined || value === null || value === "" || (Array.isArray(value) && value.length === 0)) {
    return <span className="text-muted-foreground">{compact ? "—" : emptyLabel}</span>;
  }
  switch (field.kind) {
    case "boolean":
      return value ? (
        <span className="inline-flex items-center gap-1"><Check aria-hidden className="size-4" />{yes}</span>
      ) : (
        <span className="inline-flex items-center gap-1 text-muted-foreground"><Minus aria-hidden className="size-4" />{no}</span>
      );
    case "date":
      return <time dateTime={String(value)} className="tabular-nums whitespace-nowrap">{dateFmt(locale).format(new Date(String(value)))}</time>;
    case "enum":
      return <Badge variant="outline" className="bg-card">{String(value)}</Badge>;
    case "number":
      return <span className="tabular-nums">{String(value)}</span>;
    case "objectId": {
      const id = String(value);
      const label = labels[id];
      const text = label ?? (compact ? `…${id.slice(-6)}` : id);
      return field.ref ? (
        <Link href={`/admin/${field.ref}/${id}`} className="font-medium text-primary underline-offset-4 hover:underline" title={id}>
          {text}
        </Link>
      ) : (
        <code className="font-mono text-sm" title={id}>{text}</code>
      );
    }
    case "list":
      return <span>{(value as string[]).join(", ")}</span>;
    case "json": {
      if (compact) return <span className="text-muted-foreground">{Array.isArray(value) ? `[${value.length}]` : "{…}"}</span>;
      return <pre className="max-h-96 overflow-auto rounded-lg bg-muted p-3 font-mono text-sm whitespace-pre-wrap">{JSON.stringify(value, null, 2)}</pre>;
    }
    default: {
      const s = String(value);
      if (compact) return <span className="line-clamp-2 max-w-[28ch] break-words" title={s.length > 60 ? s : undefined}>{s}</span>;
      return <span className="break-words whitespace-pre-wrap">{s}</span>;
    }
  }
}
