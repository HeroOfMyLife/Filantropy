"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { applyToOpportunity, toggleSavedOpportunity, getMyStatusForOpportunity } from "@/lib/data/applications";
import type { ApplicationStatus } from "@/lib/data/types";

export default function OpportunityActions({
  opportunityId,
  initialSpotsRemaining,
  isFull: initialIsFull,
}: {
  opportunityId: string;
  initialSpotsRemaining: number;
  isFull: boolean;
}) {
  const router = useRouter();
  const [userId, setUserId] = useState<string | null | "loading">("loading");
  const [applicationStatus, setApplicationStatus] = useState<ApplicationStatus | null>(null);
  const [isSaved, setIsSaved] = useState(false);
  const [spotsRemaining, setSpotsRemaining] = useState(initialSpotsRemaining);
  const [applying, setApplying] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    getCurrentUser().then(async (user) => {
      if (cancelled) return;
      setUserId(user?.id ?? null);
      if (user) {
        const status = await getMyStatusForOpportunity(user.id, opportunityId);
        if (cancelled) return;
        setApplicationStatus(status.applicationStatus);
        setIsSaved(status.isSaved);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [opportunityId]);

  const isFull = initialIsFull || spotsRemaining <= 0;
  const hasApplied = applicationStatus !== null;

  async function handleApply() {
    if (userId === "loading") return;
    if (!userId) {
      router.push("/login");
      return;
    }
    setApplying(true);
    setError(null);
    try {
      await applyToOpportunity(opportunityId, userId);
      setApplicationStatus("confirmed");
      setSpotsRemaining((n) => Math.max(n - 1, 0));
    } catch {
      setError("Couldn't apply — you may have already applied, or the last spot just went.");
    } finally {
      setApplying(false);
    }
  }

  async function handleSave() {
    if (userId === "loading") return;
    if (!userId) {
      router.push("/login");
      return;
    }
    const next = !isSaved;
    setIsSaved(next); // optimistic
    setSaving(true);
    setError(null);
    try {
      await toggleSavedOpportunity(userId, opportunityId, next);
    } catch {
      setIsSaved(!next); // rollback
      setError("Couldn't update saved status — try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div>
      <div className="flex gap-2.5">
        <button
          onClick={handleApply}
          disabled={applying || hasApplied || (isFull && !hasApplied)}
          className={
            hasApplied
              ? "flex-1 rounded-pill bg-accent py-[11px] text-center text-[13px] font-bold text-on-accent"
              : isFull
                ? "flex-1 rounded-pill border border-border py-[11px] text-center text-[13px] font-bold text-text-secondary"
                : "flex-1 rounded-pill bg-primary py-[11px] text-center text-[13px] font-bold text-on-primary transition-colors hover:bg-primary-hover disabled:opacity-60"
          }
        >
          {hasApplied ? "Confirmed" : isFull ? "Waitlist" : applying ? "Applying…" : "Apply Now"}
        </button>

        <button
          onClick={handleSave}
          disabled={saving}
          className="rounded-pill border border-border px-[18px] py-[11px] text-[13px] font-bold text-text-secondary transition-colors hover:border-border-hover disabled:opacity-60"
        >
          {isSaved ? "Saved" : "Save"}
        </button>
      </div>

      {error && <p className="mt-2.5 text-xs font-semibold text-primary">{error}</p>}
    </div>
  );
}
