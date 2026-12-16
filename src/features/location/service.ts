import * as Location from 'expo-location';

import { usePrayerSettings } from '@/features/prayer/store';

import type { City } from './cities';
import { useLocationStore, type SavedLocation } from './store';

export type DetectError = 'denied' | 'unavailable';
export type DetectResult = { ok: true; location: SavedLocation } | { ok: false; error: DetectError; canAskAgain: boolean };

const withTimeout = <T,>(p: Promise<T>, ms: number) =>
  Promise.race([p, new Promise<never>((_, reject) => setTimeout(() => reject(new Error('timeout')), ms))]);

async function describe(latitude: number, longitude: number): Promise<{ label: string; countryCode: string | null }> {
  try {
    // Uses the OS geocoder. Fails offline, so we fall back to coordinates.
    const [place] = await withTimeout(Location.reverseGeocodeAsync({ latitude, longitude }), 8000);
    if (place) {
      const city = place.city ?? place.subregion ?? place.region ?? place.district;
      const label = [city, place.country].filter(Boolean).join(', ');
      if (label) return { label, countryCode: place.isoCountryCode ?? null };
    }
  } catch {
    // ignore: label falls back to coordinates below
  }
  return { label: `${latitude.toFixed(3)}, ${longitude.toFixed(3)}`, countryCode: null };
}

function save(location: SavedLocation) {
  useLocationStore.getState().setLocation(location);
  usePrayerSettings.getState().applyRegionalDefaults(location.countryCode);
}

/** Ask for permission (if needed) and resolve the device position. */
export async function detectLocation(): Promise<DetectResult> {
  const perm = await Location.requestForegroundPermissionsAsync();
  if (perm.status !== 'granted') return { ok: false, error: 'denied', canAskAgain: perm.canAskAgain };
  return readPosition();
}

async function readPosition(): Promise<DetectResult> {
  try {
    const pos =
      (await withTimeout(Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced }), 15000).catch(() => null)) ??
      (await Location.getLastKnownPositionAsync({ maxAge: 24 * 3600 * 1000 }));
    if (!pos) return { ok: false, error: 'unavailable', canAskAgain: true };
    const { latitude, longitude } = pos.coords;
    const meta = await describe(latitude, longitude);
    const location: SavedLocation = { latitude, longitude, ...meta, source: 'gps', updatedAt: Date.now() };
    save(location);
    return { ok: true, location };
  } catch {
    return { ok: false, error: 'unavailable', canAskAgain: true };
  }
}

/**
 * Silently refresh a GPS-sourced location when the app opens, only if
 * permission was already granted and the fix is older than `maxAgeMs`
 * (keeps times correct after travel without nagging for permission).
 */
export async function refreshLocationIfStale(maxAgeMs = 3 * 3600 * 1000): Promise<void> {
  const current = useLocationStore.getState().location;
  if (!current || current.source !== 'gps' || Date.now() - current.updatedAt < maxAgeMs) return;
  const perm = await Location.getForegroundPermissionsAsync();
  if (perm.status !== 'granted') return;
  await readPosition();
}

export function chooseCity(city: City, lang: string) {
  save({
    latitude: city.latitude,
    longitude: city.longitude,
    label: `${lang === 'ar' && city.nameAr ? city.nameAr : city.name}, ${city.country}`,
    countryCode: city.countryCode,
    source: 'manual',
    updatedAt: Date.now(),
  });
}
