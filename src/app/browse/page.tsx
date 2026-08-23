import AppHeader from "@/components/app/AppHeader";
import BrowseControls from "@/components/browse/BrowseControls";
import ResultsGrid from "@/components/browse/ResultsGrid";
import { getNearbyOpportunities } from "@/lib/data/opportunities";
import type { Opportunity, SortBy } from "@/lib/data/types";
import { DEFAULT_LOCATION } from "@/lib/geo";

export default async function BrowsePage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; causes?: string; radius?: string; sort?: string }>;
}) {
  const params = await searchParams;
  const query = params.q ?? "";
  const causeSlugs = params.causes ? params.causes.split(",").filter(Boolean) : [];
  const radiusKm = Number(params.radius) || 25;
  const sortBy = params.sort || "distance";
  // "matched" is ranked client-side in ResultsGrid (needs the signed-in user's quiz
  // results) — fetch in a sane distance order as the base to rank on top of.
  const dbSortBy: SortBy = sortBy === "matched" ? "distance" : (sortBy as SortBy);

  let opportunities: Opportunity[] = [];
  let dbUnavailable = false;

  try {
    opportunities = await getNearbyOpportunities({
      lat: DEFAULT_LOCATION.lat,
      lng: DEFAULT_LOCATION.lng,
      radiusKm,
      causeSlugs,
      query,
      sortBy: dbSortBy,
    });
  } catch {
    // Most likely cause during setup: the Supabase migrations haven't been run against
    // this project yet, so the `nearby_opportunities` function / tables don't exist.
    dbUnavailable = true;
  }

  return (
    <div className="min-h-screen">
      <AppHeader />

      <BrowseControls
        city={DEFAULT_LOCATION.city}
        query={query}
        radiusKm={radiusKm}
        causeSlugs={causeSlugs}
        sortBy={sortBy}
      />

      <div className="px-6 pb-10 md:px-7">
        {dbUnavailable ? (
          <div className="rounded-card border border-border bg-surface p-8 text-center">
            <p className="text-sm font-semibold text-text">Can&apos;t reach the database yet.</p>
            <p className="mt-1 text-sm text-text-muted">
              This usually means the Supabase migrations haven&apos;t been run against this
              project yet — see the README for the two-step SQL Editor setup.
            </p>
          </div>
        ) : opportunities.length === 0 ? (
          <div className="rounded-card border border-border bg-surface p-8 text-center">
            <p className="text-sm font-semibold text-text">No opportunities match yet.</p>
            <p className="mt-1 text-sm text-text-muted">
              Try widening the distance, clearing a cause filter, or searching a different term.
            </p>
          </div>
        ) : (
          <ResultsGrid opportunities={opportunities} sortBy={sortBy} />
        )}
      </div>
    </div>
  );
}
