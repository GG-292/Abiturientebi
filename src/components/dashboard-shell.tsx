import { getTranslations } from "next-intl/server";
import type { CurrentUser } from "@/lib/auth/session";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

/**
 * Shared dashboard frame: greeting, pending-approval banner, real content (children),
 * then placeholder cards for sections not built yet.
 */
export async function DashboardShell({
  user,
  title,
  sections,
  children,
}: {
  user: CurrentUser;
  title: string;
  sections: string[];
  children?: React.ReactNode;
}) {
  const t = await getTranslations("dashboard");
  const c = await getTranslations("common");
  return (
    <section className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10">
      <div>
        <p className="text-sm text-muted-foreground">{title}</p>
        <h1 className="text-2xl font-semibold">{t("hello", { name: user.name })}</h1>
      </div>
      {user.status === "pending" && (
        <div role="status" className="rounded-lg border border-amber-300 bg-amber-50 p-4 text-amber-900">
          <p className="font-medium">{t("pendingTitle")}</p>
          <p className="text-sm">{t("pendingBody")}</p>
        </div>
      )}
      {children}
      {sections.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {sections.map((s) => (
            <Card key={s}>
              <CardHeader><CardTitle>{s}</CardTitle></CardHeader>
              <CardContent className="text-sm text-muted-foreground">{c("comingSoon")}</CardContent>
            </Card>
          ))}
        </div>
      )}
    </section>
  );
}
