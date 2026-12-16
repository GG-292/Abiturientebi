import { getTranslations } from "next-intl/server";
import { Clock } from "lucide-react";
import type { CurrentUser } from "@/lib/auth/session";
import { ComingSoonList, type SoonItem } from "./dashboard/coming-soon-list";

/**
 * Shared dashboard frame: greeting, pending-approval notice, real content (children),
 * and a compact list of sections that are not built yet (beside the content on wide screens).
 */
export async function DashboardShell({
  user,
  title,
  sections,
  children,
}: {
  user: CurrentUser;
  title: string;
  sections: SoonItem[];
  children?: React.ReactNode;
}) {
  const t = await getTranslations("dashboard");
  return (
    <section className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-8 sm:py-10">
      <header className="flex flex-col gap-1 border-b pb-5">
        <h1 className="text-2xl font-semibold sm:text-3xl">{t("hello", { name: user.name })}</h1>
        <p className="text-sm text-muted-foreground">{title}</p>
      </header>
      {user.status === "pending" && (
        <div role="status" className="flex gap-3 rounded-xl border border-warning/30 bg-warning-soft p-4 text-warning-foreground">
          <Clock className="mt-0.5 size-5 shrink-0" aria-hidden />
          <div>
            <p className="font-medium">{t("pendingTitle")}</p>
            <p className="mt-0.5 text-sm text-pretty">{t("pendingBody")}</p>
          </div>
        </div>
      )}
      {children ? (
        <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_17rem]">
          <div className="flex min-w-0 flex-col gap-8">{children}</div>
          <aside className="lg:sticky lg:top-20">
            <ComingSoonList items={sections} />
          </aside>
        </div>
      ) : (
        <div className="max-w-md">
          <ComingSoonList items={sections} />
        </div>
      )}
    </section>
  );
}
