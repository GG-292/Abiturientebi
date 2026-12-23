import { getTranslations } from "next-intl/server";
import type { LucideIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader } from "@/components/ui/card";
import { Item, ItemActions, ItemContent, ItemGroup, ItemMedia, ItemTitle } from "@/components/ui/item";

export type SoonItem = { label: string; icon: LucideIcon };

/** Planned, not-yet-built sections: one compact muted list instead of empty cards. */
export async function ComingSoonList({ items }: { items: SoonItem[] }) {
  const t = await getTranslations("dashboard");
  if (!items.length) return null;
  return (
    <Card role="region" aria-labelledby="coming-soon" className="border border-dashed bg-muted/40 ring-0">
      <CardHeader>
        <h2 id="coming-soon" className="text-xl font-semibold">{t("soonTitle")}</h2>
        <CardDescription className="text-pretty">{t("soonBody")}</CardDescription>
      </CardHeader>
      <CardContent>
        <ItemGroup className="gap-0 divide-y">
          {items.map(({ label, icon: Icon }) => (
            <Item key={label} role="listitem" className="flex-nowrap rounded-none border-0 px-0 text-muted-foreground">
              <ItemMedia variant="icon"><Icon aria-hidden /></ItemMedia>
              <ItemContent><ItemTitle className="line-clamp-none">{label}</ItemTitle></ItemContent>
              <ItemActions><Badge variant="outline" className="bg-card text-muted-foreground">{t("soon")}</Badge></ItemActions>
            </Item>
          ))}
        </ItemGroup>
      </CardContent>
    </Card>
  );
}
