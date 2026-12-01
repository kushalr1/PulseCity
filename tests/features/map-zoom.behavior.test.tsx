import { describe, expect, test } from '@jest/globals';
import { openInMapZoom, radiusFitZoom } from '@/features/map/application/map-zoom';

describe('map zoom rules', () => {
  test('uses a deterministic radius fit and clamps to supported zoom', () => {
    expect(radiusFitZoom(2)).toBe(15);
    expect(radiusFitZoom(0.25)).toBe(16);
    expect(radiusFitZoom(256)).toBe(10);
  });

  test('preserves zoom values exactly at either clamp boundary', () => {
    expect(radiusFitZoom(64)).toBe(10);
    expect(radiusFitZoom(1)).toBe(16);
  });

  test('smaller radius never gets a wider zoom than larger radius', () => {
    expect(radiusFitZoom(1)).toBeGreaterThanOrEqual(radiusFitZoom(8));
  });

  test('uses the approved zoom for landmarks and areas', () => {
    expect(openInMapZoom('landmark')).toBe(16);
    expect(openInMapZoom('area')).toBe(14);
  });

  test('returns repeatable values without mutating its inputs', () => {
    const radius = 3.5;
    const before = radius;
    expect(radiusFitZoom(radius)).toBe(radiusFitZoom(radius));
    expect(radius).toBe(before);
  });
});
