import { Coordinates, Qibla } from 'adhan';

import type { LatLng } from '@/features/prayer/engine';

export const KAABA: LatLng = { latitude: 21.4225, longitude: 39.8262 };

/** Great-circle bearing from `from` to the Kaaba, degrees clockwise from true North. */
export function qiblaBearing(from: LatLng): number {
  return Qibla(new Coordinates(from.latitude, from.longitude));
}

const toRad = (d: number) => (d * Math.PI) / 180;
const toDeg = (r: number) => (r * 180) / Math.PI;

/** Haversine distance in km. */
export function distanceKm(a: LatLng, b: LatLng = KAABA): number {
  const R = 6371.0088;
  const dLat = toRad(b.latitude - a.latitude);
  const dLon = toRad(b.longitude - a.longitude);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.latitude)) * Math.cos(toRad(b.latitude)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
}

/** Normalise any angle to [0, 360). */
export const normalize = (deg: number) => ((deg % 360) + 360) % 360;

/** Signed smallest difference target − current in (−180, 180]. Positive = turn right. */
export function angleDelta(current: number, target: number): number {
  const d = normalize(target - current);
  return d > 180 ? d - 360 : d;
}

/** Points along the great circle (for drawing the map line). */
export function greatCirclePath(from: LatLng, to: LatLng = KAABA, segments = 64): LatLng[] {
  const φ1 = toRad(from.latitude);
  const λ1 = toRad(from.longitude);
  const φ2 = toRad(to.latitude);
  const λ2 = toRad(to.longitude);
  const δ = distanceKm(from, to) / 6371.0088;
  if (δ === 0) return [from];
  const points: LatLng[] = [];
  for (let i = 0; i <= segments; i++) {
    const f = i / segments;
    const A = Math.sin((1 - f) * δ) / Math.sin(δ);
    const B = Math.sin(f * δ) / Math.sin(δ);
    const x = A * Math.cos(φ1) * Math.cos(λ1) + B * Math.cos(φ2) * Math.cos(λ2);
    const y = A * Math.cos(φ1) * Math.sin(λ1) + B * Math.cos(φ2) * Math.sin(λ2);
    const z = A * Math.sin(φ1) + B * Math.sin(φ2);
    points.push({ latitude: toDeg(Math.atan2(z, Math.hypot(x, y))), longitude: toDeg(Math.atan2(y, x)) });
  }
  return points;
}
