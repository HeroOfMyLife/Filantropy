"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { User } from "lucide-react";

const NAV_LINKS = [
  { label: "Browse", href: "/browse" },
  { label: "Dashboard", href: "/dashboard" },
  { label: "For Organizations", href: "/organizations" },
];

/** Light-surface header for the app screens (Browse/Detail/Dashboard) — distinct from the
 *  landing page's transparent SiteHeader, which sits over full-bleed photography. Matches
 *  the 1a spec: #fffdf9 surface, bottom border, terracotta active nav item. */
export default function AppHeader() {
  const pathname = usePathname();

  return (
    <header className="border-b border-border bg-surface">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-[18px] md:px-7">
        <div className="flex items-center gap-7">
          <Link href="/" className="font-display text-xl font-bold tracking-[0.2px] text-text">
            FILANTROPY
          </Link>

          <nav className="hidden items-center gap-5 text-sm font-semibold md:flex">
            {NAV_LINKS.map((link) => {
              const active = pathname === link.href || (link.href !== "/" && pathname.startsWith(link.href));
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={active ? "text-primary" : "text-text-secondary transition-colors hover:text-text"}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-3.5">
          <div className="hidden rounded-pill bg-surface-tint p-[3px] text-[12.5px] font-bold sm:flex">
            <span className="rounded-pill bg-primary px-3.5 py-1.5 text-on-primary">Volunteer</span>
            <span className="px-3.5 py-1.5 text-text-secondary">Organization</span>
          </div>
          <Link
            href="/dashboard"
            aria-label="Your dashboard"
            className="flex h-[34px] w-[34px] items-center justify-center rounded-full bg-accent text-on-accent"
          >
            <User size={16} strokeWidth={2.5} />
          </Link>
        </div>
      </div>
    </header>
  );
}
