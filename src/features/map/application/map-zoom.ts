export type MapTargetKind = 'landmark' | 'area';

const MIN_ZOOM = 10;
const MAX_ZOOM = 16;

/**
 * Deterministic map rule: each doubling of the requested radius widens the
 * view by one zoom level, anchored at zoom 16 for a 1 km radius.
 */
export function radiusFitZoom(radiusKm: number): number {
  if (!Number.isFinite(radiusKm) || radiusKm <= 0) return MAX_ZOOM;
  const zoom = Math.round(MAX_ZOOM - Math.log2(radiusKm));
  return Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, zoom));
}

export function openInMapZoom(target: MapTargetKind): number {
  return target === 'landmark' ? 16 : 14;
}
