import type { SceneMood } from '../scene-registry';

/**
 * Mood cross-fade opacities. Layers rendered for transition `id` stay frozen until the UI thread
 * activates that id, then follow the one shared eased progress `e`.
 */
export function incomingMoodOpacity(id: number, activeId: number, e: number) {
  'worklet';
  if (id === activeId) return Math.max(0, Math.min(1, e));
  // Committed before its transition started: keep the target hidden. Older ids are settled targets.
  return id > activeId ? 0 : 1;
}

export function outgoingMoodOpacity(id: number, activeId: number, e: number) {
  'worklet';
  if (id === activeId) return 1 - Math.max(0, Math.min(1, e));
  // Before its transition starts, the frozen outgoing composition is exactly what was on screen.
  return id > activeId ? 1 : 0;
}

/**
 * Per-mood weights of one surface. The target fades from `start` to 1 with the shared progress `e`; each
 * frozen mood fades from the weight it had on screen when the newer mood took over, down to 0.
 */
export type MoodWeights = { target: SceneMood; start: number; frozen: Partial<Record<SceneMood, number>> };
// Frozen moods below this weight are invisible.
const MIN_FROZEN_WEIGHT = 0.02;
/** How strongly `mood` is drawn by `weights` at eased progress `e`. */
export function moodLayerWeight(weights: MoodWeights, mood: SceneMood, e: number) {
  'worklet';
  const p = Math.max(0, Math.min(1, e));
  if (mood === weights.target) return weights.start + (1 - weights.start) * p;
  const frozen = weights.frozen[mood];
  return frozen === undefined ? 0 : frozen * (1 - p);
}

/** Freeze what `weights` show at progress `held`, then fade toward `nextMood` starting from that frame. */
export function retargetWeights(weights: MoodWeights, held: number, nextMood: SceneMood): MoodWeights {
  'worklet';
  const frozen: Partial<Record<SceneMood, number>> = {};
  let start = 0;
  const moods = [...(Object.keys(weights.frozen) as SceneMood[]), weights.target];
  for (const mood of moods) {
    const shown = moodLayerWeight(weights, mood, held);
    if (mood === nextMood) start = shown;
    else if (shown >= MIN_FROZEN_WEIGHT) frozen[mood] = shown;
  }
  return { target: nextMood, start, frozen };
}


/** Every mood a Home surface can show; the fixed slot pool is filled from this list. */
export const SCENE_MOODS: readonly SceneMood[] = ['chill', 'social', 'nature', 'active', 'foodie', 'explore'];

/** Moods the permanent slots hold at mount: the current mood first, then the rest in chip order. */
export function initialSlotMoods(mood: SceneMood, count: number): SceneMood[] {
  return [mood, ...SCENE_MOODS.filter((item) => item !== mood)].slice(0, count);
}

/**
 * Slot that shows `next` once the fade starts: the one already holding it, else the least visible slot at the
 * first frame of the new fade (`weights` already retargeted). Runs on the UI thread, so no React commit is needed
 * to decide it; React only swaps the chosen slot's source afterwards.
 */
export function pickSlotForMood(slots: readonly SceneMood[], weights: MoodWeights, next: SceneMood) {
  'worklet';
  let best = 0;
  let bestWeight = Infinity;
  for (let index = 0; index < slots.length; index += 1) {
    if (slots[index] === next) return index;
    const weight = moodLayerWeight(weights, slots[index], 0);
    if (weight < bestWeight) { best = index; bestWeight = weight; }
  }
  return best;
}

/**
 * Weight of one permanent slot. A slot whose rendered mood is not yet the mood assigned to it on the UI thread
 * (React has not swapped its source) draws nothing, so a stale mood is never shown.
 */
export function slotLayerWeight(weights: MoodWeights, assigned: SceneMood, rendered: SceneMood, e: number) {
  'worklet';
  return assigned === rendered ? moodLayerWeight(weights, assigned, e) : 0;
}

/**
 * Zero the weight of moods whose slot has not rendered their source yet. Those moods were gated to 0 on screen,
 * so a retarget must continue from 0 for them (no 1-frame pop when the source lands after a rapid second tap).
 * Call on weights already retargeted at the held frame.
 */
export function dropUnrenderedMoods(weights: MoodWeights, assigned: readonly SceneMood[], rendered: readonly SceneMood[]): MoodWeights {
  'worklet';
  const frozen = { ...weights.frozen };
  let start = weights.start;
  for (let index = 0; index < assigned.length; index += 1) {
    if (assigned[index] === rendered[index]) continue;
    if (assigned[index] === weights.target) start = 0;
    else delete frozen[assigned[index]];
  }
  return { target: weights.target, start, frozen };
}

/**
 * The whole UI-thread retarget step of one surface: freeze the on-screen blend at `held`, continue from 0 for
 * moods whose slot has not rendered, then pick/assign the slot of `next`. `swapped` is true when a slot had to be
 * re-pointed; that slot draws nothing until React renders its new source, so with a slow commit the mood would
 * pop in late. The pool therefore holds one slot per mood and `swapped` stays false.
 */
export function retargetSlots(weights: MoodWeights, slots: readonly SceneMood[], rendered: readonly SceneMood[], held: number, next: SceneMood) {
  'worklet';
  let nextWeights = dropUnrenderedMoods(retargetWeights(weights, held, next), slots, rendered);
  const index = pickSlotForMood(slots, nextWeights, next);
  if (slots[index] === next) return { weights: nextWeights, slots: slots as SceneMood[], swapped: false };
  const frozen = { ...nextWeights.frozen };
  delete frozen[slots[index]];
  nextWeights = { ...nextWeights, frozen };
  const reassigned = slots.slice();
  reassigned[index] = next;
  return { weights: nextWeights, slots: reassigned, swapped: true };
}
