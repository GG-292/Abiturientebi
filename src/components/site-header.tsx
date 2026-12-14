import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { getSession } from "@/lib/auth/session";
import { LocaleSwitcher } from "./locale-switcher";
import { LogoutButton } from "./logout-button";
import { buttonVariants } from "@/components/ui/button";

export async function SiteHeader() {
  const [t, session] = await Promise.all([getTranslations("common"), getSession()]);
  return (
    <header className="border-b">
      <div className="mx-auto flex min-h-14 max-w-6xl flex-wrap items-center gap-x-2 gap-y-1 px-4 py-2 sm:flex-nowrap sm:gap-4">
        <Link href="/" className="mr-auto font-semibold sm:mr-0">{t("appName")}</Link>
        <nav className="order-last flex w-full items-center gap-1 text-sm sm:order-none sm:w-auto sm:flex-1">
          <Link href="/classes" className={buttonVariants({ variant: "ghost", size: "sm" })}>{t("classes")}</Link>
        </nav>
        <LocaleSwitcher />
        {session ? (
          <>
            <Link href="/dashboard" className={buttonVariants({ variant: "outline", size: "sm" })}>{t("dashboard")}</Link>
            <LogoutButton label={t("logout")} />
          </>
        ) : (
          <>
            <Link href="/login" className={buttonVariants({ variant: "ghost", size: "sm" })}>{t("login")}</Link>
            <Link href="/register" className={buttonVariants({ size: "sm" })}>{t("register")}</Link>
          </>
        )}
      </div>
    </header>
  );
}
