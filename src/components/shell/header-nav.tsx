"use client";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { LayoutDashboard, LogIn, Menu, UserPlus, Users, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ButtonLink } from "@/components/ui/button-link";
import { Sheet, SheetClose, SheetContent, SheetFooter, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import { LogoutButton } from "@/components/logout-button";

type Labels = {
  classes: string;
  dashboard: string;
  login: string;
  register: string;
  logout: string;
  menu: string;
  closeMenu: string;
  mainNav: string;
};

/**
 * Header navigation. Desktop: inline links with the current route marked.
 * Phone: one row (wordmark, language, menu button) and a side sheet.
 */
export function HeaderNav({
  signedIn,
  labels,
  localeSwitcher,
}: {
  signedIn: boolean;
  labels: Labels;
  localeSwitcher: React.ReactNode;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const isClasses = pathname === "/classes" || pathname.startsWith("/classes/");
  const isDashboard = pathname.startsWith("/dashboard") || pathname.startsWith("/admin");
  const isLogin = pathname === "/login";
  const isRegister = pathname === "/register";

  const close = () => setOpen(false);
  const current = (active: boolean) => (active ? ("page" as const) : undefined);
  const desktopLink = (active: boolean) =>
    active ? "bg-secondary text-secondary-foreground hover:bg-secondary" : "text-muted-foreground";
  const mobileLink = (active: boolean) =>
    cn("justify-start px-4", active && "bg-secondary text-secondary-foreground hover:bg-secondary");

  return (
    <>
      <nav aria-label={labels.mainNav} className="hidden flex-1 items-center gap-1 lg:flex">
        <ButtonLink variant="ghost" href="/classes" aria-current={current(isClasses)} className={desktopLink(isClasses)}>
          {labels.classes}
        </ButtonLink>
      </nav>

      <div className="shrink-0">{localeSwitcher}</div>

      <div className="hidden items-center gap-2 lg:flex">
        {signedIn ? (
          <>
            <ButtonLink
              variant="outline"
              href="/dashboard"
              aria-current={current(isDashboard)}
              className={isDashboard ? "border-primary/30 bg-secondary text-secondary-foreground" : undefined}
            >
              <LayoutDashboard aria-hidden />
              {labels.dashboard}
            </ButtonLink>
            <LogoutButton label={labels.logout} />
          </>
        ) : (
          <>
            <ButtonLink variant="ghost" href="/login" aria-current={current(isLogin)} className={desktopLink(isLogin)}>
              {labels.login}
            </ButtonLink>
            <ButtonLink href="/register" aria-current={current(isRegister)}>{labels.register}</ButtonLink>
          </>
        )}
      </div>

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger render={<Button variant="outline" size="icon" className="lg:hidden" aria-label={labels.menu} />}>
          <Menu aria-hidden className="size-6" />
        </SheetTrigger>
        <SheetContent showCloseButton={false} className="data-[side=right]:w-[85%]">
          <SheetHeader className="flex-row items-center justify-between">
            <SheetTitle>{labels.menu}</SheetTitle>
            <SheetClose render={<Button variant="ghost" size="icon" aria-label={labels.closeMenu} />}>
              <X aria-hidden className="size-6" />
            </SheetClose>
          </SheetHeader>
          <nav aria-label={labels.mainNav} className="flex flex-col gap-2 px-6">
            <ButtonLink variant="ghost" size="lg" href="/classes" aria-current={current(isClasses)} className={mobileLink(isClasses)} onClick={close}>
              <Users aria-hidden />
              {labels.classes}
            </ButtonLink>
            {signedIn ? (
              <ButtonLink variant="ghost" size="lg" href="/dashboard" aria-current={current(isDashboard)} className={mobileLink(isDashboard)} onClick={close}>
                <LayoutDashboard aria-hidden />
                {labels.dashboard}
              </ButtonLink>
            ) : (
              <ButtonLink variant="ghost" size="lg" href="/login" aria-current={current(isLogin)} className={mobileLink(isLogin)} onClick={close}>
                <LogIn aria-hidden />
                {labels.login}
              </ButtonLink>
            )}
          </nav>
          <SheetFooter className="border-t">
            {signedIn ? (
              <LogoutButton label={labels.logout} variant="outline" size="lg" onDone={close} />
            ) : (
              <ButtonLink size="lg" href="/register" aria-current={current(isRegister)} onClick={close}>
                <UserPlus aria-hidden />
                {labels.register}
              </ButtonLink>
            )}
          </SheetFooter>
        </SheetContent>
      </Sheet>
    </>
  );
}
