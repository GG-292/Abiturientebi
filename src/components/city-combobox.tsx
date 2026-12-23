"use client";
import { useTranslations } from "next-intl";
import { CITIES } from "@/lib/catalog";
import { cityLabel } from "@/components/classes/labels";
import { Combobox, ComboboxContent, ComboboxInput, ComboboxItem, ComboboxList } from "@/components/ui/combobox";

const TYPED = new Set<string>(["input-change", "item-press", "clear-press"]);

/** Suggests known cities but accepts any text. Known ones are stored by their Latin key. */
export function CityCombobox({
  id,
  value,
  onChange,
  ...aria
}: {
  id: string;
  value: string;
  onChange: (city: string) => void;
  "aria-invalid"?: boolean;
}) {
  const cat = useTranslations("catalog");
  const label = (city: string) => cityLabel(cat as (key: string) => string, city);
  const known = CITIES.find((c) => c === value) ?? null;
  return (
    <Combobox
      items={CITIES}
      value={known}
      itemToStringLabel={label}
      inputValue={label(value)}
      onInputValueChange={(text, { reason }) => {
        // The combobox clears unmatched text on blur; a custom city must survive that.
        if (!TYPED.has(reason)) return;
        onChange(CITIES.find((c) => label(c) === text) ?? text);
      }}
    >
      <ComboboxInput id={id} className="w-full" {...aria} />
      <ComboboxContent>
        <ComboboxList>
          {(c: string) => <ComboboxItem key={c} value={c}>{label(c)}</ComboboxItem>}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  );
}
