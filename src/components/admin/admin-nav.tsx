"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

/** Admin menu: a scrolling row on phones, a sticky column on wide screens. */
export function AdminNav({ label, heading, links }: { label: string; heading: string; links: { href: string; label: string }[] }) {
  const pathname = usePathname();
  const active = (href: string) => (href === "/admin" ? pathname === "/admin" : pathname === href || pathname.startsWith(`${href}/`));
  return (
    <nav aria-label={label} className="lg:sticky lg:top-24 lg:self-start">
      <p className="mb-2 hidden px-3 text-sm font-medium text-muted-foreground lg:block">{heading}</p>
      <ul className="-mx-4 flex gap-1 overflow-x-auto px-4 pb-2 lg:mx-0 lg:flex-col lg:overflow-visible lg:px-0 lg:pb-0">
        {links.map((l) => (
          <li key={l.href} className="shrink-0">
            <Link
              href={l.href}
              aria-current={active(l.href) ? "page" : undefined}
              className={cn(
                "flex h-10 items-center rounded-lg px-3 text-sm whitespace-nowrap text-muted-foreground transition-colors outline-none hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50",
                active(l.href) && "bg-secondary font-medium text-secondary-foreground hover:bg-secondary",
              )}
            >
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
