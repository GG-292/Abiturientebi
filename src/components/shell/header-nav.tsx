"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { LayoutDashboard, LogIn, Menu, UserPlus, Users, X } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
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
  language: string;
  mainNav: string;
};

/**
 * Header navigation. Desktop: inline links with the current route marked.
 * Phone: one row (wordmark, language, menu button) and a disclosure panel below the bar.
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
  const panelId = useId();
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  const isClasses = pathname === "/classes" || pathname.startsWith("/classes/");
  const isDashboard = pathname.startsWith("/dashboard") || pathname.startsWith("/admin");
  const isLogin = pathname === "/login";
  const isRegister = pathname === "/register";

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    const onPointer = (e: PointerEvent) => {
      const target = e.target as Node;
      if (!panelRef.current?.contains(target) && !buttonRef.current?.contains(target)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [open]);

  const close = () => setOpen(false);
  const desktopLink = (active: boolean) =>
    cn(
      buttonVariants({ variant: "ghost", size: "sm" }),
      "text-muted-foreground",
      active && "bg-secondary text-secondary-foreground hover:bg-secondary",
    );
  const mobileLink = (active: boolean) =>
    cn(
      "flex min-h-11 items-center gap-3 rounded-lg px-3 text-[0.95rem] font-medium transition-colors hover:bg-muted",
      active && "bg-secondary text-secondary-foreground",
    );

  return (
    <>
      <nav aria-label={labels.mainNav} className="hidden flex-1 items-center gap-1 sm:flex">
        <Link href="/classes" aria-current={isClasses ? "page" : undefined} className={desktopLink(isClasses)}>
          {labels.classes}
        </Link>
      </nav>

      <div className="shrink-0">{localeSwitcher}</div>

      <div className="hidden items-center gap-1.5 sm:flex">
        {signedIn ? (
          <>
            <Link
              href="/dashboard"
              aria-current={isDashboard ? "page" : undefined}
              className={cn(buttonVariants({ variant: "outline", size: "sm" }), isDashboard && "border-primary/30 bg-secondary text-secondary-foreground")}
            >
              <LayoutDashboard aria-hidden />
              {labels.dashboard}
            </Link>
            <LogoutButton label={labels.logout} />
          </>
        ) : (
          <>
            <Link href="/login" aria-current={isLogin ? "page" : undefined} className={desktopLink(isLogin)}>
              {labels.login}
            </Link>
            <Link href="/register" aria-current={isRegister ? "page" : undefined} className={buttonVariants({ size: "sm" })}>
              {labels.register}
            </Link>
          </>
        )}
      </div>

      <button
        ref={buttonRef}
        type="button"
        className={cn(buttonVariants({ variant: "ghost", size: "icon" }), "size-10 sm:hidden")}
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={open ? labels.closeMenu : labels.menu}
        onClick={() => setOpen((o) => !o)}
      >
        {open ? <X className="size-5" aria-hidden /> : <Menu className="size-5" aria-hidden />}
      </button>

      <div
        ref={panelRef}
        id={panelId}
        hidden={!open}
        className="absolute inset-x-0 top-full border-b bg-background px-4 pt-2 pb-4 shadow-[0_12px_24px_-12px_oklch(0.22_0.03_262/0.18)] sm:hidden"
      >
        <nav aria-label={labels.menu} className="flex flex-col gap-1">
          <Link href="/classes" aria-current={isClasses ? "page" : undefined} className={mobileLink(isClasses)} onClick={close}>
            <Users className="size-4 text-muted-foreground" aria-hidden />
            {labels.classes}
          </Link>
          {signedIn ? (
            <Link href="/dashboard" aria-current={isDashboard ? "page" : undefined} className={mobileLink(isDashboard)} onClick={close}>
              <LayoutDashboard className="size-4 text-muted-foreground" aria-hidden />
              {labels.dashboard}
            </Link>
          ) : (
            <Link href="/login" aria-current={isLogin ? "page" : undefined} className={mobileLink(isLogin)} onClick={close}>
              <LogIn className="size-4 text-muted-foreground" aria-hidden />
              {labels.login}
            </Link>
          )}
        </nav>
        <div className="mt-3 border-t pt-3">
          {signedIn ? (
            <LogoutButton label={labels.logout} variant="outline" className="h-11 w-full text-[0.95rem]" onDone={close} />
          ) : (
            <Link href="/register" className={cn(buttonVariants(), "h-11 w-full text-[0.95rem]")} onClick={close}>
              <UserPlus aria-hidden />
              {labels.register}
            </Link>
          )}
        </div>
      </div>
    </>
  );
}
