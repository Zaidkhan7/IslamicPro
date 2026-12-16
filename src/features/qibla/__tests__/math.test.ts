import { angleDelta, distanceKm, greatCirclePath, KAABA, normalize, qiblaBearing } from '../math';

describe('qibla math', () => {
  it('gives well-known bearings', () => {
    // Widely published values: London ≈ 119°, New York ≈ 58.5°, Jakarta ≈ 295°.
    expect(qiblaBearing({ latitude: 51.5074, longitude: -0.1278 })).toBeCloseTo(119, 0);
    expect(qiblaBearing({ latitude: 40.7128, longitude: -74.006 })).toBeCloseTo(58.5, 0);
    expect(Math.abs(qiblaBearing({ latitude: -6.2088, longitude: 106.8456 }) - 295)).toBeLessThan(1);
  });

  it('computes great-circle distance', () => {
    expect(distanceKm(KAABA)).toBe(0);
    // London → Makkah ≈ 4,790 km
    expect(Math.abs(distanceKm({ latitude: 51.5074, longitude: -0.1278 }) - 4790)).toBeLessThan(30);
  });

  it('normalizes and diffs angles across north', () => {
    expect(normalize(-10)).toBe(350);
    expect(normalize(370)).toBe(10);
    expect(angleDelta(350, 10)).toBe(20);
    expect(angleDelta(10, 350)).toBe(-20);
    expect(angleDelta(0, 180)).toBe(180);
  });

  it('builds a great-circle path ending at the Kaaba', () => {
    const path = greatCirclePath({ latitude: 51.5, longitude: -0.12 }, KAABA, 10);
    expect(path).toHaveLength(11);
    expect(path[10].latitude).toBeCloseTo(KAABA.latitude, 4);
    expect(path[10].longitude).toBeCloseTo(KAABA.longitude, 4);
  });
});
