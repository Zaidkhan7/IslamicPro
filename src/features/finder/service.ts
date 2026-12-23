import { getSupabase, isSupabaseConfigured } from '@/lib/supabase';

import type { Place, PlacesProvider, PlacesQuery } from './types';

export class PlacesError extends Error {
  constructor(readonly code: 'not_configured' | 'rate_limited' | 'unavailable') {
    super(code);
    this.name = 'PlacesError';
  }
}

/**
 * Google Places via the `places-search` Supabase Edge Function. The Google key
 * lives only on the server; supabase-js sends the anon key (or user session)
 * as a JWT, which Supabase verifies (verify_jwt) before the function runs.
 */
export const supabasePlacesProvider: PlacesProvider = {
  isConfigured: isSupabaseConfigured,
  async search({ category, center, radiusMeters, languageCode }: PlacesQuery): Promise<Place[]> {
    if (!isSupabaseConfigured) throw new PlacesError('not_configured');
    const { data, error } = await getSupabase().functions.invoke<{ places: Place[] }>('places-search', {
      body: { category, latitude: center.latitude, longitude: center.longitude, radiusMeters, languageCode },
    });
    if (error) {
      const status = (error as { context?: { status?: number } }).context?.status;
      if (status === 429) throw new PlacesError('rate_limited');
      if (status === 500) throw new PlacesError('not_configured');
      throw new PlacesError('unavailable');
    }
    return data?.places ?? [];
  },
};

export const placesProvider: PlacesProvider = supabasePlacesProvider;
