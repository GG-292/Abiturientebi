"use client";
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";

type Option<V extends string> = { value: V; label: string };

/** shadcn Select for a flat option list. With `name` it submits inside a plain GET form. */
export function OptionSelect<V extends string>({
  options,
  id,
  name,
  value,
  defaultValue,
  onValueChange,
  disabled,
  className,
  ...aria
}: {
  options: Option<V>[];
  id?: string;
  name?: string;
  value?: V;
  defaultValue?: V;
  onValueChange?: (value: V) => void;
  disabled?: boolean;
  className?: string;
  "aria-label"?: string;
  "aria-invalid"?: boolean;
}) {
  return (
    <Select
      items={options}
      name={name}
      value={value}
      defaultValue={defaultValue}
      disabled={disabled}
      onValueChange={(v) => { if (v !== null) onValueChange?.(v); }}
    >
      <SelectTrigger id={id} className={cn("w-full", className)} {...aria}>
        <SelectValue className="block! truncate" />
      </SelectTrigger>
      <SelectContent alignItemWithTrigger={false} align="start">
        <SelectGroup>
          {options.map((o) => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}
        </SelectGroup>
      </SelectContent>
    </Select>
  );
}
