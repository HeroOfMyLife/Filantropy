"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { getProfile } from "@/lib/data/profile";
import { getImpactStats, getMyApplications, getSavedOpportunities } from "@/lib/data/applications";
import { getLatestCauseScores, archetypeFromScores } from "@/lib/data/survey";
import type { ImpactStats } from "@/lib/data/types";
import AppHeader from "@/components/app/AppHeader";

interface UpcomingRow {
  id: string;
  status: string;
  opportunities: { id: string; title: string; schedule_label: string } | null;
}

interface SavedRow {
  opportunity_id: string;
  opportunities: { id: string; title: string } | null;
}

export default function DashboardPage() {
  const router = useRouter();
  const [name, setName] = useState<string | null>(null);
  const [stats, setStats] = useState<ImpactStats | null>(null);
  const [upcoming, setUpcoming] = useState<UpcomingRow[]>([]);
  const [saved, setSaved] = useState<SavedRow[]>([]);
  const [archetype, setArchetype] = useState<string | null>(null);
  const [state, setState] = useState<"loading" | "ready" | "error">("loading");

  useEffect(() => {
    let cancelled = false;

    getCurrentUser().then(async (user) => {
      if (cancelled) return;
      if (!user) {
        router.replace("/login");
        return;
      }

      try {
        const [profile, impact, applications, savedOpportunities, causeScores] = await Promise.all([
          getProfile(user.id),
          getImpactStats(user.id),
          getMyApplications(user.id),
          getSavedOpportunities(user.id),
          getLatestCauseScores(user.id).catch(() => null),
        ]);
        if (cancelled) return;

        setName(profile?.fullName ?? user.email?.split("@")[0] ?? "there");
        setStats(impact);
        setArchetype(causeScores ? archetypeFromScores(causeScores) : null);
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        setUpcoming((applications as any[]).filter((a) => a.status !== "completed") as UpcomingRow[]);
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        setSaved(savedOpportunities as any[] as SavedRow[]);
        setState("ready");
      } catch {
        if (!cancelled) setState("error");
      }
    });

    return () => {
      cancelled = true;
    };
  }, [router]);

  if (state === "loading") {
    return (
      <div className="min-h-screen">
        <AppHeader />
      </div>
    );
  }

  if (state === "error") {
    return (
      <div className="min-h-screen">
        <AppHeader />
        <div className="mx-auto max-w-md px-6 py-16 text-center">
          <p className="text-sm font-semibold text-text">Can&apos;t reach the database yet.</p>
          <p className="mt-1 text-sm text-text-muted">
            This usually means the Supabase migrations haven&apos;t been run yet — see the README.
          </p>
        </div>
      </div>
    );
  }

  const initials = (name ?? "?").slice(0, 2).toUpperCase();

  return (
    <div className="min-h-screen">
      <AppHeader />

      <div className="mx-auto max-w-md px-6 py-7">
        <div className="mb-[18px] flex items-center gap-3">
          <div className="flex h-[52px] w-[52px] shrink-0 items-center justify-center rounded-full bg-accent font-display text-base font-bold text-on-accent">
            {initials}
          </div>
          <div>
            <div className="font-display text-lg font-semibold text-text">Welcome back, {name}</div>
            <div className="text-[12.5px] text-text-muted">You&apos;ve made a real difference this month.</div>
          </div>
        </div>

        <div className="mb-5 flex items-center justify-between rounded-tile bg-surface-tint px-4 py-3">
          {archetype ? (
            <>
              <span className="text-[13px] text-text-secondary">
                You&apos;re matched as <span className="font-bold text-primary">{archetype}</span>
              </span>
              <Link href="/quiz" className="whitespace-nowrap text-[12px] font-bold text-text-secondary hover:text-text">
                Retake quiz
              </Link>
            </>
          ) : (
            <>
              <span className="text-[13px] text-text-secondary">Take the quiz to get matched opportunities</span>
              <Link href="/quiz" className="whitespace-nowrap text-[12px] font-bold text-primary">
                Take the quiz →
              </Link>
            </>
          )}
        </div>

        <div className="mb-5 grid grid-cols-3 gap-2.5">
          <div className="rounded-tile bg-surface-tint p-3 text-center">
            <div className="font-display text-xl font-bold text-primary">{stats?.hours ?? 0}</div>
            <div className="text-[10.5px] font-bold uppercase text-text-secondary">Hours</div>
          </div>
          <div className="rounded-tile bg-surface-tint p-3 text-center">
            <div className="font-display text-xl font-bold text-accent">{stats?.events ?? 0}</div>
            <div className="text-[10.5px] font-bold uppercase text-text-secondary">Events</div>
          </div>
          <div className="rounded-tile bg-surface-tint p-3 text-center">
            <div className="font-display text-xl font-bold text-text">{stats?.badges ?? 0}</div>
            <div className="text-[10.5px] font-bold uppercase text-text-secondary">Badges</div>
          </div>
        </div>

        <div className="mb-2 text-[11.5px] font-bold uppercase text-text-muted">Upcoming</div>
        {upcoming.length === 0 ? (
          <p className="border-b border-border py-3 text-[13px] text-text-muted">
            Nothing yet —{" "}
            <Link href="/browse" className="font-semibold text-primary">
              browse opportunities
            </Link>
            .
          </p>
        ) : (
          upcoming.map((row) =>
            row.opportunities ? (
              <Link
                key={row.id}
                href={`/opportunity/${row.opportunities.id}`}
                className="flex items-center justify-between border-b border-border py-2.5"
              >
                <div>
                  <div className="text-[13px] font-bold text-text">{row.opportunities.title}</div>
                  <div className="text-[11.5px] text-text-muted">{row.opportunities.schedule_label}</div>
                </div>
                <span className="whitespace-nowrap rounded-pill bg-accent px-[9px] py-1 text-[10.5px] font-bold text-on-accent">
                  {row.status === "confirmed" ? "Confirmed" : row.status}
                </span>
              </Link>
            ) : null
          )
        )}

        <div className="mb-2 mt-4 text-[11.5px] font-bold uppercase text-text-muted">Saved</div>
        {saved.length === 0 ? (
          <p className="py-2 text-[13px] text-text-muted">Nothing saved yet.</p>
        ) : (
          saved.map((row) =>
            row.opportunities ? (
              <Link
                key={row.opportunity_id}
                href={`/opportunity/${row.opportunities.id}`}
                className="flex items-center justify-between border-b border-border py-2 last:border-b-0"
              >
                <span className="text-[13px] text-text">{row.opportunities.title}</span>
              </Link>
            ) : null
          )
        )}
      </div>
    </div>
  );
}
