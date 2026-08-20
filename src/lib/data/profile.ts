import { getSupabaseClient } from '@/lib/supabase'
import type { Profile } from './types'

function mapRow(row: {
  id: string
  full_name: string | null
  avatar_url: string | null
  city: string | null
  lat: number | null
  lng: number | null
  radius_km: number
  audience_mode: Profile['audienceMode']
}): Profile {
  return {
    id: row.id,
    fullName: row.full_name,
    avatarUrl: row.avatar_url,
    city: row.city,
    lat: row.lat,
    lng: row.lng,
    radiusKm: row.radius_km,
    audienceMode: row.audience_mode,
  }
}

export async function getProfile(userId: string): Promise<Profile | null> {
  const supabase = getSupabaseClient()
  const { data, error } = await supabase.from('profiles').select('*').eq('id', userId).maybeSingle()
  if (error) throw error
  return data ? mapRow(data) : null
}

/** Called right after signup, and whenever the location picker or audience toggle changes. */
export async function upsertProfile(userId: string, updates: Partial<Omit<Profile, 'id'>>) {
  const supabase = getSupabaseClient()
  const { error } = await supabase.from('profiles').upsert({
    id: userId,
    full_name: updates.fullName,
    avatar_url: updates.avatarUrl,
    city: updates.city,
    lat: updates.lat,
    lng: updates.lng,
    radius_km: updates.radiusKm,
    audience_mode: updates.audienceMode,
  })
  if (error) throw error
}
