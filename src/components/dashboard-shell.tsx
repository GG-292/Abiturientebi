import { getTranslations } from "next-intl/server";
import { Clock } from "lucide-react";
import type { CurrentUser } from "@/lib/auth/session";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { ComingSoonList, type SoonItem } from "./dashboard/coming-soon-list";
import { ProfilePhoto } from "./uploads/profile-photo";

/**
 * Shared dashboard frame: greeting with the user's picture, pending-approval notice, real content (children),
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
    <section className="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-10 sm:px-6 sm:py-14">
      <header className="flex flex-col gap-6">
        <div className="flex flex-col gap-2">
          <h1 className="text-3xl font-semibold sm:text-4xl">{t("hello", { name: user.name })}</h1>
          <p className="text-lg text-muted-foreground">{title}</p>
        </div>
        {user.role !== "admin" && (
          <ProfilePhoto name={user.name} avatarUrl={user.avatarUrl} kind={user.role === "business" ? "logo" : "photo"} />
        )}
      </header>
      {user.status === "pending" && (
        <Alert role="status" className="border-warning/30 bg-warning-soft text-warning-foreground">
          <Clock aria-hidden />
          <AlertTitle className="text-base font-semibold">{t("pendingTitle")}</AlertTitle>
          <AlertDescription className="text-warning-foreground">{t("pendingBody")}</AlertDescription>
        </Alert>
      )}
      {children ? (
        <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_23rem]">
          <div className="flex min-w-0 flex-col gap-12">{children}</div>
          <aside className="lg:sticky lg:top-24">
            <ComingSoonList items={sections} />
          </aside>
        </div>
      ) : (
        <div className="max-w-2xl">
          <ComingSoonList items={sections} />
        </div>
      )}
    </section>
  );
}
