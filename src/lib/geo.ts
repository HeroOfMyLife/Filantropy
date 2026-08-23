// Lagos city-centre approximation — covers Victoria Island, Yaba, Surulere and Lekki
// (all within the seed data) comfortably at a ~25km radius. Used as the default search
// anchor until a real location picker exists (see plan's open questions).
export const DEFAULT_LOCATION = { city: "Lagos, NG", lat: 6.48, lng: 3.4 };

/** Great-circle distance in km — mirrors the SQL calculation in nearby_opportunities(). */
export function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.asin(Math.sqrt(a));
}
