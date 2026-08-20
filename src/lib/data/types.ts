export type AudienceMode = 'volunteer' | 'organization'
export type ApplicationStatus = 'pending' | 'confirmed' | 'completed'
export type OpportunityStatus = 'open' | 'full' | 'closed'
export type SortBy = 'distance' | 'date' | 'need'

export interface Profile {
  id: string
  fullName: string | null
  avatarUrl: string | null
  city: string | null
  lat: number | null
  lng: number | null
  radiusKm: number
  audienceMode: AudienceMode
}

export interface Opportunity {
  id: string
  orgId: string
  orgName: string
  orgVerified: boolean
  causeSlug: string
  causeLabel: string
  title: string
  description: string
  photoUrl: string | null
  address: string | null
  startsAt: string
  scheduleLabel: string
  spotsTotal: number
  spotsRemaining: number
  requirements: string | null
  status: OpportunityStatus
  distanceKm: number
}

export interface Application {
  id: string
  opportunityId: string
  volunteerId: string
  status: ApplicationStatus
  message: string | null
  createdAt: string
}

export interface BrowseFilters {
  lat: number
  lng: number
  radiusKm?: number
  causeSlugs?: string[]
  query?: string
  sortBy?: SortBy
}

export interface ImpactStats {
  hours: number
  events: number
  badges: number
}
