import Image from "next/image";
import Link from "next/link";
import type { Opportunity } from "@/lib/data/types";
import { formatDistance } from "@/lib/format";

export default function OpportunityCard({ opportunity }: { opportunity: Opportunity }) {
  const isFull = opportunity.status === "full" || opportunity.spotsRemaining <= 0;

  return (
    <Link
      href={`/opportunity/${opportunity.id}`}
      className="group overflow-hidden rounded-card border border-border bg-surface transition-colors hover:border-border-hover"
    >
      <div className="relative h-[110px] w-full bg-surface-tint">
        {opportunity.photoUrl && (
          <Image
            src={opportunity.photoUrl}
            alt=""
            fill
            sizes="(min-width: 768px) 33vw, 100vw"
            className="object-cover"
          />
        )}
      </div>

      <div className="p-3.5">
        <div className="flex items-start justify-between gap-2">
          <div className="text-[14.5px] font-bold leading-snug text-text">{opportunity.title}</div>
          <span className="shrink-0 whitespace-nowrap rounded-pill bg-accent px-2 py-[3px] text-[10.5px] font-bold text-on-accent">
            {formatDistance(opportunity.distanceKm)}
          </span>
        </div>

        <div className="mt-[3px] mb-2.5 text-[12.5px] text-text-muted">{opportunity.orgName}</div>

        <div className="mb-3 text-xs text-text-secondary">
          {opportunity.scheduleLabel} ·{" "}
          {isFull ? "Full" : `${opportunity.spotsRemaining} spot${opportunity.spotsRemaining === 1 ? "" : "s"} left`}
        </div>

        <div
          className={
            isFull
              ? "rounded-pill border border-border py-2.5 text-center text-[12.5px] font-bold text-text-secondary"
              : "rounded-pill bg-primary py-2.5 text-center text-[12.5px] font-bold text-on-primary transition-colors group-hover:bg-primary-hover"
          }
        >
          {isFull ? "Waitlist" : "View & Apply"}
        </div>
      </div>
    </Link>
  );
}
