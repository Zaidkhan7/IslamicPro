import type { LatLng } from '@/features/prayer/engine';
import { distanceKm } from '@/features/qibla/math';

import type { Place, PlaceWithDistance } from './types';

/**
 * Adds the distance from the user's exact location (computed on-device; only a
 * rounded location is ever sent to the server), drops places outside the
 * radius (text search only biases towards it), and sorts nearest first.
 */
export function withDistance(places: Place[], from: LatLng, radiusMeters: number): PlaceWithDistance[] {
  const maxKm = radiusMeters / 1000;
  return places
    .map((p) => ({ ...p, distanceKm: distanceKm(from, p) }))
    .filter((p) => p.distanceKm <= maxKm)
    .sort((a, b) => a.distanceKm - b.distanceKm);
}

/** "350 m" under 1 km, "1.2 km" under 10 km, "14 km" beyond. */
export function formatDistance(km: number): { value: number; unit: 'm' | 'km' } {
  if (km < 1) return { value: Math.max(10, Math.round((km * 1000) / 10) * 10), unit: 'm' };
  if (km < 10) return { value: Math.round(km * 10) / 10, unit: 'km' };
  return { value: Math.round(km), unit: 'km' };
}
