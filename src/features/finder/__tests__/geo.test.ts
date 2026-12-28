import { formatDistance, withDistance } from '../geo';
import type { Place } from '../types';

const place = (id: string, latitude: number, longitude: number): Place => ({
  id,
  name: id,
  address: null,
  latitude,
  longitude,
  mapsUri: null,
  typeLabel: null,
});

describe('withDistance', () => {
  const london = { latitude: 51.5074, longitude: -0.1278 };

  it('sorts nearest first and drops places outside the radius', () => {
    const result = withDistance(
      [
        place('far', 51.5074, -0.0278), // ~6.9 km east
        place('near', 51.5084, -0.1278), // ~0.1 km north
        place('mid', 51.5254, -0.1278), // ~2 km north
      ],
      london,
      5000,
    );
    expect(result.map((p) => p.id)).toEqual(['near', 'mid']);
    expect(result[0].distanceKm).toBeCloseTo(0.111, 2);
  });

  it('returns an empty list for no places', () => {
    expect(withDistance([], london, 2000)).toEqual([]);
  });
});

describe('formatDistance', () => {
  it('uses metres under 1 km, rounded to 10 m (min 10 m)', () => {
    expect(formatDistance(0.347)).toEqual({ value: 350, unit: 'm' });
    expect(formatDistance(0.001)).toEqual({ value: 10, unit: 'm' });
  });
  it('uses one decimal under 10 km and whole km beyond', () => {
    expect(formatDistance(1.26)).toEqual({ value: 1.3, unit: 'km' });
    expect(formatDistance(14.4)).toEqual({ value: 14, unit: 'km' });
  });
});
