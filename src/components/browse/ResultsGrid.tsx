"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { Opportunity } from "@/lib/data/types";
import { getCurrentUser } from "@/lib/auth";
import { getLatestCauseScores } from "@/lib/data/survey";
import type { CauseSlug } from "@/lib/data/causes";
import OpportunityCard from "./OpportunityCard";

/** Server-fetched opportunities are already correctly ordered for distance/date/need — this
 *  only does client-side work for the "matched" sort, which needs the signed-in user's quiz
 *  results and can't be computed server-side without wiring up full SSR auth. Falls back to
 *  the server order (unsorted-by-match, but still valid) while the fetch is in flight. */
export default function ResultsGrid({
  opportunities,
  sortBy,
}: {
  opportunities: Opportunity[];
  sortBy: string;
}) {
  const [rankedByMatch, setRankedByMatch] = useState<Opportunity[] | null>(null);
  const [notice, setNotice] = useState<{ text: string; href: string; cta: string } | null>(null);

  useEffect(() => {
    if (sortBy !== "matched") return;

    let cancelled = false;
    (async () => {
      const user = await getCurrentUser();
      if (cancelled) return;
      if (!user) {
        setNotice({ text: "Log in to see matches based on your quiz answers.", href: "/login", cta: "Log in" });
        return;
      }

      const scores = await getLatestCauseScores(user.id).catch(() => null);
      if (cancelled) return;
      if (!scores || Object.keys(scores).length === 0) {
        setNotice({ text: "Take the 2-minute matching quiz to rank these by fit.", href: "/quiz", cta: "Take the quiz" });
        return;
      }

      const scored = [...opportunities].sort(
        (a, b) => (scores[b.causeSlug as CauseSlug] ?? 0) - (scores[a.causeSlug as CauseSlug] ?? 0)
      );
      setNotice(null);
      setRankedByMatch(scored);
    })();

    return () => {
      cancelled = true;
    };
  }, [sortBy, opportunities]);

  const showMatched = sortBy === "matched" && rankedByMatch !== null;
  const displayList = showMatched ? rankedByMatch : opportunities;

  return (
    <>
      {sortBy === "matched" && notice && (
        <div className="mb-4 flex items-center justify-between gap-3 rounded-card border border-border bg-surface px-4 py-3">
          <p className="text-[13px] text-text-secondary">{notice.text}</p>
          <Link href={notice.href} className="whitespace-nowrap text-[13px] font-bold text-primary">
            {notice.cta} →
          </Link>
        </div>
      )}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {displayList.map((opportunity) => (
          <OpportunityCard key={opportunity.id} opportunity={opportunity} />
        ))}
      </div>
    </>
  );
}
