import type { LatLng } from '@/features/prayer/engine';

export type FinderCategory = 'mosque' | 'halal';

/** Search radii the server accepts (metres). */
export const RADII_METERS = [2000, 5000, 10000, 25000] as const;
export type RadiusMeters = (typeof RADII_METERS)[number];

export interface Place {
  id: string;
  name: string;
  address: string | null;
  latitude: number;
  longitude: number;
  /** Google Maps link for the place (directions, hours, reviews). */
  mapsUri: string | null;
  typeLabel: string | null;
}

export interface PlaceWithDistance extends Place {
  distanceKm: number;
}

export interface PlacesQuery {
  category: FinderCategory;
  center: LatLng;
  radiusMeters: RadiusMeters;
  languageCode?: string;
}

/** Swappable provider (see docs/ARCHITECTURE.md → Planned integration interfaces). */
export interface PlacesProvider {
  readonly isConfigured: boolean;
  search(query: PlacesQuery): Promise<Place[]>;
}
