import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Calendar, Users, ClipboardCheck } from "lucide-react";
import AppHeader from "@/components/app/AppHeader";
import OpportunityActions from "@/components/opportunity/OpportunityActions";
import { getOpportunityById } from "@/lib/data/opportunities";
import { formatDistance } from "@/lib/format";
import { DEFAULT_LOCATION } from "@/lib/geo";

export default async function OpportunityDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  let opportunity;
  try {
    opportunity = await getOpportunityById(id, DEFAULT_LOCATION);
  } catch {
    return (
      <div className="min-h-screen">
        <AppHeader />
        <div className="mx-auto max-w-2xl px-6 py-16 text-center">
          <p className="text-sm font-semibold text-text">Can&apos;t reach the database yet.</p>
          <p className="mt-1 text-sm text-text-muted">
            This usually means the Supabase migrations haven&apos;t been run yet — see the README.
          </p>
        </div>
      </div>
    );
  }

  if (!opportunity) notFound();

  const isFull = opportunity.status === "full" || opportunity.spotsRemaining <= 0;

  return (
    <div className="min-h-screen">
      <AppHeader />

      <div className="mx-auto max-w-2xl">
        <div className="overflow-hidden border border-border bg-surface sm:mt-8 sm:rounded-card sm:border">
          <div className="relative h-[260px] w-full bg-surface-tint">
            {opportunity.photoUrl && (
              <Image src={opportunity.photoUrl} alt="" fill sizes="672px" className="object-cover" priority />
            )}
          </div>

          <div className="p-6 sm:p-7">
            <span className="mb-2.5 inline-block rounded-pill bg-accent px-2.5 py-1 text-[11px] font-bold text-on-accent">
              {formatDistance(opportunity.distanceKm)} away
            </span>

            <h1 className="mb-1 font-display text-2xl font-semibold text-text">{opportunity.title}</h1>
            <p className="mb-3.5 text-[13px] text-text-muted">
              Hosted by {opportunity.orgName}
              {opportunity.orgVerified && " · Verified"}
              {opportunity.address && ` · ${opportunity.address}`}
            </p>

            <p className="mb-5 text-[13px] leading-relaxed text-text-secondary">{opportunity.description}</p>

            <div className="mb-5 flex flex-col gap-2 text-[12.5px] text-text-secondary">
              <div className="flex items-center gap-2">
                <Calendar size={16} className="shrink-0 text-text-muted" />
                <span>{opportunity.scheduleLabel}</span>
              </div>
              <div className="flex items-center gap-2">
                <Users size={16} className="shrink-0 text-text-muted" />
                <span>
                  {isFull
                    ? `Full — ${opportunity.spotsTotal} of ${opportunity.spotsTotal} spots taken`
                    : `${opportunity.spotsTotal - opportunity.spotsRemaining} of ${opportunity.spotsTotal} spots taken`}
                </span>
              </div>
              {opportunity.requirements && (
                <div className="flex items-center gap-2">
                  <ClipboardCheck size={16} className="shrink-0 text-text-muted" />
                  <span>{opportunity.requirements}</span>
                </div>
              )}
            </div>

            <OpportunityActions
              opportunityId={opportunity.id}
              initialSpotsRemaining={opportunity.spotsRemaining}
              isFull={isFull}
            />
          </div>
        </div>

        <div className="px-6 py-6 sm:px-0">
          <Link href="/browse" className="text-[13px] font-semibold text-text-secondary hover:text-text">
            ← Back to Browse
          </Link>
        </div>
      </div>
    </div>
  );
}
