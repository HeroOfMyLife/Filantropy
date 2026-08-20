import Link from "next/link";

export default function Footer() {
  return (
    <footer className="border-t border-border bg-surface">
      <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-8 px-6 py-12 md:flex-row md:items-center md:px-10">
        <div>
          <div className="font-display text-lg font-bold text-text">
            FILANTROPY
          </div>
          <p className="mt-2 max-w-xs text-xs text-text-muted">
            A free volunteer matching platform, built for QuantumHack 2026.
          </p>
        </div>

        <div className="flex flex-wrap gap-x-8 gap-y-3 text-[13px] font-semibold text-text-secondary">
          <Link href="/browse" className="hover:text-text">
            Browse opportunities
          </Link>
          <Link href="/organizations" className="hover:text-text">
            For organizations
          </Link>
          <Link href="/login" className="hover:text-text">
            Log in
          </Link>
        </div>
      </div>
    </footer>
  );
}
