"use client";

import Link from "next/link";

const NAV_LINKS = [
  { label: "Browse", href: "/browse" },
  { label: "How it works", href: "#how-it-works" },
  { label: "For Organizations", href: "/organizations" },
];

export default function SiteHeader() {
  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-white/10 bg-black/25 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4 md:px-10">
        <Link
          href="/"
          className="font-display text-xl font-bold tracking-[0.2px] text-white"
        >
          FILANTROPY
        </Link>

        <nav className="hidden items-center gap-7 text-sm font-semibold text-white/85 md:flex">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="transition-colors hover:text-white"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <Link
            href="/login"
            className="hidden rounded-pill px-4 py-2 text-[13px] font-bold text-white/90 transition-colors hover:text-white sm:inline-block"
          >
            Log in
          </Link>
          <Link
            href="/login"
            className="rounded-pill bg-primary px-5 py-2.5 text-[13px] font-bold text-on-primary transition-colors hover:bg-primary-hover"
          >
            Get started
          </Link>
        </div>
      </div>
    </header>
  );
}
