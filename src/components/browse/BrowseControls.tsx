"use client";

import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import { MapPin } from "lucide-react";
import { CAUSES } from "@/lib/data/causes";

const RADIUS_OPTIONS = [
  { km: 10, label: "10 km" },
  { km: 25, label: "25 km" },
  { km: 50, label: "50 km" },
  { km: 3000, label: "All of Nigeria" },
];

const SORT_OPTIONS: { value: string; label: string }[] = [
  { value: "distance", label: "Closest first" },
  { value: "date", label: "Soonest date" },
  { value: "need", label: "Most spots needed" },
  { value: "matched", label: "Matched for you" },
];

export default function BrowseControls({
  city,
  query,
  radiusKm,
  causeSlugs,
  sortBy,
}: {
  city: string;
  query: string;
  radiusKm: number;
  causeSlugs: string[];
  sortBy: string;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [, startTransition] = useTransition();
  const [text, setText] = useState(query);
  const [prevQuery, setPrevQuery] = useState(query);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Sync local text from the URL when it changes externally (e.g. browser back/forward) —
  // adjusting state during render rather than in an effect avoids an extra render pass.
  if (query !== prevQuery) {
    setPrevQuery(query);
    setText(query);
  }

  function pushParams(updates: Record<string, string | null>) {
    const params = new URLSearchParams(searchParams.toString());
    for (const [key, value] of Object.entries(updates)) {
      if (value === null || value === "") params.delete(key);
      else params.set(key, value);
    }
    startTransition(() => {
      router.push(`${pathname}?${params.toString()}`, { scroll: false });
    });
  }

  function handleTextChange(value: string) {
    setText(value);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => pushParams({ q: value || null }), 250);
  }

  function toggleCause(slug: string) {
    const next = causeSlugs.includes(slug)
      ? causeSlugs.filter((s) => s !== slug)
      : [...causeSlugs, slug];
    pushParams({ causes: next.length ? next.join(",") : null });
  }

  return (
    <div className="px-6 pb-5 pt-6 md:px-7">
      <h1 className="mb-1 font-display text-[26px] font-semibold text-text">
        Find your people. Do good nearby.
      </h1>
      <p className="mb-[18px] text-sm text-text-muted">
        Matched to opportunities within your reach — literally.
      </p>

      <div className="mb-3.5 flex flex-col gap-2.5 sm:flex-row">
        <input
          value={text}
          onChange={(e) => handleTextChange(e.target.value)}
          placeholder="Search causes, skills, or organizations…"
          className="flex-1 rounded-pill border border-border bg-surface px-[18px] py-[11px] text-[13.5px] text-text placeholder:text-text-muted focus:border-border-hover focus:outline-none"
        />

        <div className="flex items-center gap-1.5 rounded-pill border border-border bg-surface px-[14px] py-[11px] text-[13.5px] font-semibold text-text">
          <MapPin size={15} className="text-text-muted" strokeWidth={2.5} />
          <span>{city}</span>
          <span className="text-text-muted">·</span>
          <select
            value={radiusKm}
            onChange={(e) => pushParams({ radius: e.target.value })}
            className="bg-transparent font-semibold text-text focus:outline-none"
          >
            {RADIUS_OPTIONS.map((opt) => (
              <option key={opt.km} value={opt.km}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <button
          onClick={() => pushParams({ q: text || null })}
          className="rounded-pill bg-primary px-[22px] py-[11px] text-[13.5px] font-bold text-on-primary transition-colors hover:bg-primary-hover"
        >
          Search
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {CAUSES.map((cause) => {
          const active = causeSlugs.includes(cause.slug);
          return (
            <button
              key={cause.slug}
              onClick={() => toggleCause(cause.slug)}
              className={
                active
                  ? "rounded-pill bg-primary px-[13px] py-1.5 text-xs font-bold text-on-primary"
                  : "rounded-pill bg-chip px-[13px] py-1.5 text-xs font-bold text-text-secondary transition-colors hover:bg-border-hover"
              }
            >
              {cause.label}
            </button>
          );
        })}

        <div className="ml-auto flex items-center gap-1 self-center text-xs font-bold text-text-muted">
          <span>Sort:</span>
          <select
            value={sortBy}
            onChange={(e) => pushParams({ sort: e.target.value })}
            className="bg-transparent font-bold text-text-muted focus:outline-none"
          >
            {SORT_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
}
