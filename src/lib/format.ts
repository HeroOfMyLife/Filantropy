/** One decimal under 10 km, whole numbers above — per the 1a distance-display spec. */
export function formatDistance(km: number): string {
  if (km < 10) return `${km.toFixed(1)} km`
  return `${Math.round(km)} km`
}
