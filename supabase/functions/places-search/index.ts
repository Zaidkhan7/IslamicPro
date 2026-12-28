// Supabase Edge Function (Deno): server-side proxy for Google Places API (New).
//
// Why a proxy: the Places key never ships in the app, so it can't be extracted
// and abused. This function only allows the two searches the app needs, with
// a fixed field list (which fixes the cost per call).
//
// Privacy: coordinates are rounded to 2 decimals (~1 km) before they reach
// Google, and this function never logs coordinates or results.
//
// Secrets: GOOGLE_PLACES_API_KEY (supabase secrets set GOOGLE_PLACES_API_KEY=...)
// Deploy:  supabase functions deploy places-search
// See docs/SETUP.md → "Mosque & halal finder".

type Category = 'mosque' | 'halal';

interface SearchRequest {
  category: Category;
  latitude: number;
  longitude: number;
  radiusMeters: number;
  languageCode?: string;
}

/**
 * Pro-tier fields only. Adding rating, userRatingCount or currentOpeningHours
 * moves every call to the more expensive Enterprise SKU — see docs/SETUP.md.
 */
const FIELD_MASK = [
  'places.id',
  'places.displayName',
  'places.shortFormattedAddress',
  'places.location',
  'places.googleMapsUri',
  'places.primaryTypeDisplayName',
].join(',');

const ALLOWED_RADII = [2000, 5000, 10000, 25000];
const MAX_RESULTS = 20;

// Best-effort per-IP limit. Isolates are recycled, so this only blunts bursts;
// the hard limit is the daily quota cap you set in Google Cloud.
const RATE_LIMIT = { windowMs: 60_000, max: 20 };
const hits = new Map<string, { count: number; resetAt: number }>();

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

function json(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' },
  });
}

function rateLimited(ip: string): boolean {
  const now = Date.now();
  const entry = hits.get(ip);
  if (!entry || entry.resetAt < now) {
    hits.set(ip, { count: 1, resetAt: now + RATE_LIMIT.windowMs });
    if (hits.size > 10_000) hits.clear();
    return false;
  }
  entry.count += 1;
  return entry.count > RATE_LIMIT.max;
}

const round2 = (n: number) => Math.round(n * 100) / 100;

function parseRequest(raw: unknown): SearchRequest | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Record<string, unknown>;
  const { category, latitude, longitude, radiusMeters, languageCode } = r;
  if (category !== 'mosque' && category !== 'halal') return null;
  if (typeof latitude !== 'number' || !Number.isFinite(latitude) || Math.abs(latitude) > 90) return null;
  if (typeof longitude !== 'number' || !Number.isFinite(longitude) || Math.abs(longitude) > 180) return null;
  if (typeof radiusMeters !== 'number' || !ALLOWED_RADII.includes(radiusMeters)) return null;
  if (languageCode !== undefined && (typeof languageCode !== 'string' || !/^[a-z]{2,3}(-[A-Za-z]{2,4})?$/.test(languageCode))) {
    return null;
  }
  return { category, latitude: round2(latitude), longitude: round2(longitude), radiusMeters, languageCode };
}

function buildGoogleRequest(req: SearchRequest): { url: string; body: Record<string, unknown> } {
  const circle = { center: { latitude: req.latitude, longitude: req.longitude }, radius: req.radiusMeters };
  const languageCode = req.languageCode ?? 'en';
  if (req.category === 'mosque') {
    return {
      url: 'https://places.googleapis.com/v1/places:searchNearby',
      body: { includedTypes: ['mosque'], maxResultCount: MAX_RESULTS, rankPreference: 'DISTANCE', locationRestriction: { circle }, languageCode },
    };
  }
  return {
    url: 'https://places.googleapis.com/v1/places:searchText',
    body: { textQuery: 'halal restaurant', pageSize: MAX_RESULTS, rankPreference: 'DISTANCE', locationBias: { circle }, languageCode },
  };
}

interface GooglePlace {
  id?: string;
  displayName?: { text?: string };
  shortFormattedAddress?: string;
  location?: { latitude?: number; longitude?: number };
  googleMapsUri?: string;
  primaryTypeDisplayName?: { text?: string };
}

function normalize(places: GooglePlace[]) {
  return places
    .filter((p) => p.id && p.displayName?.text && typeof p.location?.latitude === 'number' && typeof p.location?.longitude === 'number')
    .map((p) => ({
      id: p.id!,
      name: p.displayName!.text!,
      address: p.shortFormattedAddress ?? null,
      latitude: p.location!.latitude!,
      longitude: p.location!.longitude!,
      mapsUri: p.googleMapsUri ?? null,
      typeLabel: p.primaryTypeDisplayName?.text ?? null,
    }));
}

Deno.serve(async (request: Request) => {
  if (request.method === 'OPTIONS') return new Response('ok', { headers: CORS_HEADERS });
  if (request.method !== 'POST') return json(405, { error: 'method_not_allowed' });

  const apiKey = Deno.env.get('GOOGLE_PLACES_API_KEY');
  if (!apiKey) return json(500, { error: 'not_configured' });

  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'unknown';
  if (rateLimited(ip)) return json(429, { error: 'rate_limited' });

  let parsed: SearchRequest | null = null;
  try {
    parsed = parseRequest(await request.json());
  } catch {
    parsed = null;
  }
  if (!parsed) return json(400, { error: 'invalid_request' });

  const { url, body } = buildGoogleRequest(parsed);
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Goog-Api-Key': apiKey, 'X-Goog-FieldMask': FIELD_MASK },
      body: JSON.stringify(body),
    });
    if (!res.ok) {
      // Log only the status: Google's error body can echo the request.
      console.error(`places upstream error: ${res.status}`);
      return json(502, { error: 'upstream_error' });
    }
    const data = (await res.json()) as { places?: GooglePlace[] };
    return json(200, { places: normalize(data.places ?? []) });
  } catch {
    console.error('places upstream unreachable');
    return json(502, { error: 'upstream_error' });
  }
});
