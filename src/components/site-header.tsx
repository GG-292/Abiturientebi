import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { getSession } from "@/lib/auth/session";
import { LocaleSwitcher } from "./locale-switcher";
import { HeaderNav } from "./shell/header-nav";

export async function SiteHeader() {
  const [t, session] = await Promise.all([getTranslations("common"), getSession()]);
  return (
    <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur-sm supports-[backdrop-filter]:bg-background/85">
      <div className="mx-auto flex h-18 max-w-7xl items-center gap-2 px-4 sm:gap-4 sm:px-6">
        <Link
          href="/"
          className="mr-auto shrink-0 rounded-sm font-heading text-lg font-semibold tracking-tight text-primary min-[360px]:text-xl lg:mr-3 lg:text-2xl"
        >
          {t("appName")}
        </Link>
        <HeaderNav
          signedIn={!!session}
          labels={{
            classes: t("classes"),
            dashboard: t("dashboard"),
            login: t("login"),
            register: t("register"),
            logout: t("logout"),
            menu: t("menu"),
            closeMenu: t("closeMenu"),
            mainNav: t("mainNav"),
          }}
          localeSwitcher={<LocaleSwitcher />}
        />
      </div>
    </header>
  );
}
