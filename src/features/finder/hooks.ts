import { useQuery } from '@tanstack/react-query';

import type { LatLng } from '@/features/prayer/engine';

import { withDistance } from './geo';
import { PlacesError, placesProvider } from './service';
import type { FinderCategory, RadiusMeters } from './types';

const round2 = (n: number) => Math.round(n * 100) / 100;

/**
 * Nearby places for a category. Cached in memory only (Google's terms don't
 * allow storing place details); the key uses the ~1 km rounded location so
 * small GPS jitter doesn't trigger new (billed) searches.
 */
export function useNearbyPlaces(category: FinderCategory, center: LatLng | null, radiusMeters: RadiusMeters, languageCode: string) {
  const rounded = center ? { latitude: round2(center.latitude), longitude: round2(center.longitude) } : null;
  return useQuery({
    queryKey: ['places', category, rounded?.latitude, rounded?.longitude, radiusMeters, languageCode],
    enabled: !!rounded && placesProvider.isConfigured,
    staleTime: 15 * 60_000,
    gcTime: 30 * 60_000,
    networkMode: 'online',
    retry: (count, error) => !(error instanceof PlacesError && error.code !== 'unavailable') && count < 1,
    queryFn: () => placesProvider.search({ category, center: rounded!, radiusMeters, languageCode }),
    select: (places) => withDistance(places, center!, radiusMeters),
  });
}
