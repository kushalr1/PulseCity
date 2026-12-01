import type { PlaceMood } from '@/features/places/domain/place';

/**
 * QA-only: fires timed mood changes so a recording can capture a true mid-fade retarget and rapid taps.
 * Enabled in dev, or in a prod bundle started with EXPO_PUBLIC_QA_MOOD=1; inert in a normal release build.
 */
export const QA_MOOD_SCRIPTS_ENABLED = __DEV__ || process.env.EXPO_PUBLIC_QA_MOOD === '1';

export type QaMoodScript = 'retarget' | 'rapid';

/** [delay ms after trigger, mood]. 'retarget': 2nd change at ~400 ms (e~0.5 of the 800 ms fade). 'rapid': 4 taps 150 ms apart. */
export const QA_MOOD_SCRIPTS: Record<QaMoodScript, readonly (readonly [number, PlaceMood])[]> = {
  retarget: [[0, 'social'], [400, 'nature']],
  rapid: [[0, 'social'], [150, 'nature'], [300, 'active'], [450, 'foodie']],
};

/** Schedules the script against `begin`; returns a cancel function. */
export function runQaMoodScript(script: QaMoodScript, begin: (mood: PlaceMood) => void) {
  const timers = QA_MOOD_SCRIPTS[script].map(([delay, mood]) => setTimeout(() => begin(mood), delay));
  return () => timers.forEach(clearTimeout);
}
