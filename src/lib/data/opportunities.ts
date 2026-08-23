import { getSupabaseClient } from '@/lib/supabase'
import { haversineKm } from '@/lib/geo'
import type { BrowseFilters, Opportunity } from './types'

interface NearbyOpportunityRow {
  id: string
  org_id: string
  org_name: string
  org_verified: boolean
  cause_slug: string
  cause_label: string
  title: string
  description: string
  photo_url: string | null
  address: string | null
  starts_at: string
  schedule_label: string
  spots_total: number
  spots_remaining: number
  requirements: string | null
  status: Opportunity['status']
  distance_km: number
}

function mapRow(row: NearbyOpportunityRow): Opportunity {
  return {
    id: row.id,
    orgId: row.org_id,
    orgName: row.org_name,
    orgVerified: row.org_verified,
    causeSlug: row.cause_slug,
    causeLabel: row.cause_label,
    title: row.title,
    description: row.description,
    photoUrl: row.photo_url,
    address: row.address,
    startsAt: row.starts_at,
    scheduleLabel: row.schedule_label,
    spotsTotal: row.spots_total,
    spotsRemaining: row.spots_remaining,
    requirements: row.requirements,
    status: row.status,
    distanceKm: row.distance_km,
  }
}

/** Distance-first search — the primary matching signal in 1a. Filters, sorting and
 *  distance calculation all happen server-side in the `nearby_opportunities` function. */
export async function getNearbyOpportunities(filters: BrowseFilters): Promise<Opportunity[]> {
  const supabase = getSupabaseClient()
  const { data, error } = await supabase.rpc('nearby_opportunities', {
    user_lat: filters.lat,
    user_lng: filters.lng,
    radius_km: filters.radiusKm ?? 5,
    cause_slugs: filters.causeSlugs?.length ? filters.causeSlugs : null,
    search_query: filters.query || null,
    sort_by: filters.sortBy ?? 'distance',
  })

  if (error) throw error
  return (data as NearbyOpportunityRow[]).map(mapRow)
}

/** For the landing page's featured cards — a handful of open opportunities near a given
 *  point, no search UI involved. */
export async function getFeaturedOpportunities(lat: number, lng: number, limit = 3): Promise<Opportunity[]> {
  const results = await getNearbyOpportunities({ lat, lng, radiusKm: 50, sortBy: 'distance' })
  return results.filter((o) => o.status === 'open').slice(0, limit)
}

/** Fetch a single opportunity by id. Pass `anchor` (e.g. the default search location) to
 *  also compute a distance badge — omit it when distance isn't meaningful for the caller. */
export async function getOpportunityById(
  id: string,
  anchor?: { lat: number; lng: number }
): Promise<Opportunity | null> {
  const supabase = getSupabaseClient()
  const { data, error } = await supabase
    .from('opportunities')
    .select(
      `id, org_id, title, description, photo_url, address, lat, lng, starts_at, schedule_label,
       spots_total, spots_remaining, requirements, status,
       organizations ( name, verified ),
       causes ( slug, label )`
    )
    .eq('id', id)
    .maybeSingle()

  if (error) throw error
  if (!data) return null

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const org = (data as any).organizations
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const cause = (data as any).causes

  return {
    id: data.id,
    orgId: data.org_id,
    orgName: org?.name ?? '',
    orgVerified: org?.verified ?? false,
    causeSlug: cause?.slug ?? '',
    causeLabel: cause?.label ?? '',
    title: data.title,
    description: data.description,
    photoUrl: data.photo_url,
    address: data.address,
    startsAt: data.starts_at,
    scheduleLabel: data.schedule_label,
    spotsTotal: data.spots_total,
    spotsRemaining: data.spots_remaining,
    requirements: data.requirements,
    status: data.status,
    distanceKm: anchor ? haversineKm(anchor.lat, anchor.lng, data.lat, data.lng) : 0,
  }
}

export async function getCauses() {
  const supabase = getSupabaseClient()
  const { data, error } = await supabase.from('causes').select('slug, label').order('label')
  if (error) throw error
  return data
}
