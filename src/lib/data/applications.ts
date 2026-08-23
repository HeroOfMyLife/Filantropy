import { getSupabaseClient } from '@/lib/supabase'
import type { Application, ImpactStats } from './types'

/** Apply to an opportunity and decrement its remaining spot count in one round trip. */
export async function applyToOpportunity(opportunityId: string, volunteerId: string, message?: string) {
  const supabase = getSupabaseClient()

  const { data: application, error: insertError } = await supabase
    .from('applications')
    .insert({ opportunity_id: opportunityId, volunteer_id: volunteerId, message, status: 'confirmed' })
    .select()
    .single()

  if (insertError) throw insertError

  const { error: rpcError } = await supabase.rpc('decrement_spots', { p_opportunity_id: opportunityId })
  if (rpcError) throw rpcError

  return application as Application
}

export async function getMyApplications(volunteerId: string) {
  const supabase = getSupabaseClient()
  const { data, error } = await supabase
    .from('applications')
    .select('id, opportunity_id, status, created_at, opportunities ( title, starts_at, schedule_label )')
    .eq('volunteer_id', volunteerId)
    .order('created_at', { ascending: false })

  if (error) throw error
  return data
}

export async function toggleSavedOpportunity(volunteerId: string, opportunityId: string, save: boolean) {
  const supabase = getSupabaseClient()
  if (save) {
    const { error } = await supabase
      .from('saved_opportunities')
      .insert({ volunteer_id: volunteerId, opportunity_id: opportunityId })
    if (error) throw error
  } else {
    const { error } = await supabase
      .from('saved_opportunities')
      .delete()
      .eq('volunteer_id', volunteerId)
      .eq('opportunity_id', opportunityId)
    if (error) throw error
  }
}

/** For an opportunity detail page: has this volunteer already applied / saved it? Used to
 *  set the initial button state (Applied vs Apply Now, Saved vs Save) on load. */
export async function getMyStatusForOpportunity(volunteerId: string, opportunityId: string) {
  const supabase = getSupabaseClient()

  const [{ data: application, error: appError }, { data: saved, error: savedError }] = await Promise.all([
    supabase
      .from('applications')
      .select('status')
      .eq('volunteer_id', volunteerId)
      .eq('opportunity_id', opportunityId)
      .maybeSingle(),
    supabase
      .from('saved_opportunities')
      .select('opportunity_id')
      .eq('volunteer_id', volunteerId)
      .eq('opportunity_id', opportunityId)
      .maybeSingle(),
  ])

  if (appError) throw appError
  if (savedError) throw savedError

  return {
    applicationStatus: (application?.status ?? null) as Application['status'] | null,
    isSaved: Boolean(saved),
  }
}

export async function getSavedOpportunities(volunteerId: string) {
  const supabase = getSupabaseClient()
  const { data, error } = await supabase
    .from('saved_opportunities')
    .select('opportunity_id, opportunities ( id, title ) ')
    .eq('volunteer_id', volunteerId)

  if (error) throw error
  return data
}

/** Impact stats are derived, not stored: hours from completed applications' opportunity
 *  duration, events from confirmed+completed count, badges from distinct causes volunteered
 *  for. Good enough for a demo dashboard — revisit if real hour-logging is needed post-hackathon. */
export async function getImpactStats(volunteerId: string): Promise<ImpactStats> {
  const supabase = getSupabaseClient()
  const { data, error } = await supabase
    .from('applications')
    .select('status, opportunities ( starts_at, ends_at, cause_id )')
    .eq('volunteer_id', volunteerId)
    .in('status', ['confirmed', 'completed'])

  if (error) throw error

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const rows = (data ?? []) as any[]
  const events = rows.length
  const causeIds = new Set(rows.map((r) => r.opportunities?.cause_id).filter(Boolean))
  const hours = rows.reduce((sum, r) => {
    const start = r.opportunities?.starts_at ? new Date(r.opportunities.starts_at).getTime() : null
    const end = r.opportunities?.ends_at ? new Date(r.opportunities.ends_at).getTime() : null
    if (start && end && end > start) return sum + (end - start) / 3_600_000
    return sum
  }, 0)

  return { hours: Math.round(hours), events, badges: causeIds.size }
}
