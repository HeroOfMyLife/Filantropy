"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { saveSurveyResponse, archetypeFromScores, type SurveyAnswers } from "@/lib/data/survey";
import { CAUSES, type CauseSlug } from "@/lib/data/causes";
import AppHeader from "@/components/app/AppHeader";

const COMMITMENT_OPTIONS = [
  { value: "once", label: "A few hours, once" },
  { value: "weekly", label: "Weekly, a few hours" },
  { value: "ongoing", label: "Regularly, ongoing" },
] as const;

const WORK_STYLE_OPTIONS = [
  { value: "physical", label: "Hands-on & physical" },
  { value: "behind-the-scenes", label: "Behind the scenes" },
  { value: "either", label: "Either works" },
] as const;

const PEOPLE_OPTIONS = [
  { value: "people", label: "Directly with people" },
  { value: "independent", label: "Independently" },
  { value: "either", label: "Either works" },
] as const;

const SKILL_OPTIONS = [
  { value: "teaching", label: "Teaching" },
  { value: "manual", label: "Manual / technical" },
  { value: "healthcare", label: "Healthcare" },
  { value: "digital", label: "Digital / tech" },
  { value: "organizing", label: "Organizing / admin" },
] as const;

const TRAVEL_OPTIONS = [
  { value: "nearby", label: "Nearby only" },
  { value: "city", label: "Across the city" },
  { value: "anywhere", label: "Anywhere" },
] as const;

const CAUSE_OPTIONS = CAUSES.map((c) => ({ value: c.slug, label: c.label }));

function PillGroup<T extends string>({
  options,
  value,
  onChange,
}: {
  options: readonly { value: T; label: string }[];
  value: T | null;
  onChange: (v: T) => void;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((opt) => (
        <button
          key={opt.value}
          type="button"
          onClick={() => onChange(opt.value)}
          className={
            value === opt.value
              ? "rounded-pill bg-primary px-4 py-2 text-[13px] font-bold text-on-primary"
              : "rounded-pill bg-chip px-4 py-2 text-[13px] font-bold text-text-secondary transition-colors hover:bg-border-hover"
          }
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}

function ChipMultiSelect({
  options,
  selected,
  onToggle,
}: {
  options: readonly { value: string; label: string }[];
  selected: string[];
  onToggle: (v: string) => void;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((opt) => {
        const active = selected.includes(opt.value);
        return (
          <button
            key={opt.value}
            type="button"
            onClick={() => onToggle(opt.value)}
            className={
              active
                ? "rounded-pill bg-primary px-4 py-2 text-[13px] font-bold text-on-primary"
                : "rounded-pill bg-chip px-4 py-2 text-[13px] font-bold text-text-secondary transition-colors hover:bg-border-hover"
            }
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

export default function QuizPage() {
  const router = useRouter();
  const [userId, setUserId] = useState<string | null | "loading">("loading");

  const [commitment, setCommitment] = useState<SurveyAnswers["commitment"] | null>(null);
  const [workStyle, setWorkStyle] = useState<SurveyAnswers["workStyle"] | null>(null);
  const [peopleFacing, setPeopleFacing] = useState<SurveyAnswers["peopleFacing"] | null>(null);
  const [skills, setSkills] = useState<string[]>([]);
  const [causes, setCauses] = useState<CauseSlug[]>([]);
  const [travel, setTravel] = useState<SurveyAnswers["travel"] | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<string | null>(null);

  useEffect(() => {
    getCurrentUser().then((user) => {
      if (!user) {
        router.replace("/login");
        return;
      }
      setUserId(user.id);
    });
  }, [router]);

  const complete = commitment && workStyle && peopleFacing && travel && causes.length > 0;

  async function handleSubmit() {
    if (!complete || userId === "loading" || !userId) return;
    setSubmitting(true);
    setError(null);
    const answers: SurveyAnswers = {
      commitment: commitment!,
      workStyle: workStyle!,
      peopleFacing: peopleFacing!,
      skills,
      causes,
      travel: travel!,
    };
    try {
      const scores = await saveSurveyResponse(userId, answers);
      setResult(archetypeFromScores(scores) ?? "Matched!");
      setTimeout(() => router.push("/dashboard"), 1400);
    } catch {
      setError("Couldn't save that — try again.");
      setSubmitting(false);
    }
  }

  if (result) {
    return (
      <div className="min-h-screen">
        <AppHeader />
        <div className="mx-auto max-w-md px-6 py-24 text-center">
          <p className="mb-1 text-sm font-semibold text-text-muted">You&apos;re matched as</p>
          <p className="font-display text-3xl font-semibold text-primary">{result}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <AppHeader />
      <div className="mx-auto max-w-lg px-6 py-8">
        <h1 className="mb-1 font-display text-2xl font-semibold text-text">
          What kind of volunteer are you?
        </h1>
        <p className="mb-7 text-[13px] text-text-muted">
          Six quick questions — we&apos;ll use this to rank Browse by fit, not just distance.
        </p>

        <div className="mb-6">
          <p className="mb-2.5 text-[13px] font-bold text-text">How much time can you commit?</p>
          <PillGroup options={COMMITMENT_OPTIONS} value={commitment} onChange={setCommitment} />
        </div>

        <div className="mb-6">
          <p className="mb-2.5 text-[13px] font-bold text-text">Hands-on work, or behind the scenes?</p>
          <PillGroup options={WORK_STYLE_OPTIONS} value={workStyle} onChange={setWorkStyle} />
        </div>

        <div className="mb-6">
          <p className="mb-2.5 text-[13px] font-bold text-text">Working directly with people, or independently?</p>
          <PillGroup options={PEOPLE_OPTIONS} value={peopleFacing} onChange={setPeopleFacing} />
        </div>

        <div className="mb-6">
          <p className="mb-2.5 text-[13px] font-bold text-text">Any relevant skills? (optional, pick any)</p>
          <ChipMultiSelect
            options={SKILL_OPTIONS}
            selected={skills}
            onToggle={(v) => setSkills((s) => (s.includes(v) ? s.filter((x) => x !== v) : [...s, v]))}
          />
        </div>

        <div className="mb-6">
          <p className="mb-2.5 text-[13px] font-bold text-text">Which causes matter most to you?</p>
          <ChipMultiSelect
            options={CAUSE_OPTIONS}
            selected={causes}
            onToggle={(v) =>
              setCauses((c) => (c.includes(v as CauseSlug) ? c.filter((x) => x !== v) : [...c, v as CauseSlug]))
            }
          />
        </div>

        <div className="mb-8">
          <p className="mb-2.5 text-[13px] font-bold text-text">How far are you willing to travel?</p>
          <PillGroup options={TRAVEL_OPTIONS} value={travel} onChange={setTravel} />
        </div>

        {error && <p className="mb-3 text-xs font-semibold text-primary">{error}</p>}

        <button
          onClick={handleSubmit}
          disabled={!complete || submitting}
          className="w-full rounded-pill bg-primary py-3 text-[13.5px] font-bold text-on-primary transition-colors hover:bg-primary-hover disabled:opacity-50"
        >
          {submitting ? "Matching…" : "See my matches"}
        </button>
      </div>
    </div>
  );
}
