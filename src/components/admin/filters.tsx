import { getTranslations } from "next-intl/server";
import { Search, X } from "lucide-react";
import type { FilterDef, ListQuery } from "@/lib/admin/data";
import { Button } from "@/components/ui/button";
import { ButtonLink } from "@/components/ui/button-link";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { FieldLegend, FieldSet } from "@/components/ui/field";

/**
 * Filter bar for one collection table. A plain GET form: works without JavaScript,
 * and the URL holds the whole state, so filtered views can be shared and bookmarked.
 * Applying starts again at page 1 (no `page` field).
 */
export async function AdminFilters({ collection, filters, query }: { collection: string; filters: FilterDef[]; query: ListQuery }) {
  const t = await getTranslations("admin.list");
  const v = query.values;
  const id = (p: string) => `filter-${p}`;

  return (
    <form method="get" action={`/admin/${collection}`} role="search" aria-label={t("filters")} className="flex flex-col gap-4 rounded-xl border bg-card p-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="flex flex-col gap-1.5 sm:col-span-2">
          <Label htmlFor={id("q")}>{t("search")}</Label>
          <Input id={id("q")} name="q" type="search" defaultValue={v.q ?? ""} placeholder={t("searchPlaceholder")} />
        </div>

        {filters.map((f) => {
          if (f.type === "select") {
            return (
              <div key={f.param} className="flex flex-col gap-1.5">
                <Label htmlFor={id(f.param)}>{f.param}</Label>
                <NativeSelect id={id(f.param)} name={f.param} defaultValue={v[f.param] ?? ""} className="w-full">
                  <NativeSelectOption value="">{t("any")}</NativeSelectOption>
                  {f.options.map((o) => (
                    <NativeSelectOption key={o} value={o}>{o}</NativeSelectOption>
                  ))}
                </NativeSelect>
              </div>
            );
          }
          if (f.type === "id") {
            return (
              <div key={f.param} className="flex flex-col gap-1.5">
                <Label htmlFor={id(f.param)}>{f.param}</Label>
                <Input
                  id={id(f.param)}
                  name={f.param}
                  defaultValue={v[f.param] ?? ""}
                  placeholder={t("idPlaceholder")}
                  pattern="[a-fA-F0-9]{24}"
                  spellCheck={false}
                  className="font-mono"
                />
              </div>
            );
          }
          const [lo, hi] = f.type === "number" ? ["_min", "_max"] : ["_from", "_to"];
          const [loLabel, hiLabel] = f.type === "number" ? [t("min"), t("max")] : [t("from"), t("to")];
          const type = f.type === "number" ? "number" : "date";
          return (
            <FieldSet key={f.param} className="min-w-0 gap-0">
              <FieldLegend variant="label">{f.param}</FieldLegend>
              <div className="grid grid-cols-2 gap-2">
                <Input type={type} name={f.param + lo} defaultValue={v[f.param + lo] ?? ""} aria-label={`${f.param} ${loLabel}`} placeholder={loLabel} />
                <Input type={type} name={f.param + hi} defaultValue={v[f.param + hi] ?? ""} aria-label={`${f.param} ${hiLabel}`} placeholder={hiLabel} />
              </div>
            </FieldSet>
          );
        })}
      </div>

      {v.sort && <Input type="hidden" name="sort" value={v.sort} />}
      {v.dir && <Input type="hidden" name="dir" value={v.dir} />}

      <div className="flex flex-wrap gap-2">
        <Button type="submit">
          <Search aria-hidden />
          {t("apply")}
        </Button>
        <ButtonLink variant="ghost" href={`/admin/${collection}`}>
          <X aria-hidden />
          {t("clear")}
        </ButtonLink>
      </div>
    </form>
  );
}
