import { describe, expect, test } from '@jest/globals';
import { retargetSlots, SCENE_MOODS, dropUnrenderedMoods, incomingMoodOpacity, initialSlotMoods, moodLayerWeight, pickSlotForMood, slotLayerWeight, outgoingMoodOpacity, retargetWeights, type MoodWeights } from '@/features/home/application/scene-transition-opacity';

describe('shared scene transition opacity', () => {
  test.each([0, 0.25, 0.5, 0.75, 1])('sets incoming scene base opacity to progress %s', (progress) => {
    expect(incomingMoodOpacity(3, 3, progress)).toBe(progress);
  });

  test.each([0, 0.25, 0.5, 0.75, 1])('fades outgoing scene from the same progress %s', (progress) => {
    expect(outgoingMoodOpacity(3, 3, progress)).toBe(1 - progress);
  });

  test('never draws the new target before its transition is active on the UI thread', () => {
    // Layers for transition 4 committed while progress still belongs to transition 3 (held mid-blend).
    expect(incomingMoodOpacity(4, 3, 0.62)).toBe(0);
    expect(outgoingMoodOpacity(4, 3, 0.62)).toBe(1);
  });

  test('a settled target stays fully drawn and its old outgoing group hidden', () => {
    expect(incomingMoodOpacity(2, 3, 0.1)).toBe(1);
    expect(outgoingMoodOpacity(2, 3, 0.1)).toBe(0);
  });

  describe('retargeting a Home mood transition', () => {
    const moods = ['chill', 'social', 'nature', 'active'] as const;
    const midSocial: MoodWeights = { target: 'social', start: 0, frozen: { chill: 1 } };

    test('first frame after retarget draws exactly what was on screen (no flash)', () => {
      const held = 0.4;
      const next = retargetWeights(midSocial, held, 'nature');
      for (const mood of moods) {
        expect(moodLayerWeight(next, mood, 0)).toBeCloseTo(moodLayerWeight(midSocial, mood, held));
      }
      expect(moodLayerWeight(next, 'nature', 0)).toBe(0);
    });

    test('retargeting back to a mood still on screen continues from its current weight', () => {
      const next = retargetWeights(midSocial, 0.4, 'chill');
      expect(next.start).toBeCloseTo(0.6);
      expect(moodLayerWeight(next, 'chill', 0)).toBeCloseTo(0.6);
      expect(moodLayerWeight(next, 'social', 0)).toBeCloseTo(0.4);
    });

    test('ends fully on the new target with every frozen mood gone', () => {
      const next = retargetWeights(retargetWeights(midSocial, 0.4, 'nature'), 0.3, 'active');
      expect(moodLayerWeight(next, 'active', 1)).toBe(1);
      for (const mood of ['chill', 'social', 'nature'] as const) expect(moodLayerWeight(next, mood, 1)).toBe(0);
    });
  });

  describe('permanent mood slots', () => {
    test('initial slots hold the current mood first and then the chip order', () => {
      expect(initialSlotMoods('social', 4)).toEqual(['social', 'chill', 'nature', 'active']);
    });

    test('a mood already in a slot reuses it; otherwise the least visible slot is re-pointed', () => {
      const slots = ['chill', 'social', 'nature', 'active'] as const;
      const mid: MoodWeights = { target: 'social', start: 0, frozen: { chill: 1 } };
      const toNature = retargetWeights(mid, 0.4, 'nature');
      expect(pickSlotForMood(slots, toNature, 'nature')).toBe(2);
      const toFoodie = retargetWeights(mid, 0.4, 'foodie');
      // 'nature' and 'active' are invisible; the first of them is taken, never a visible slot.
      expect(pickSlotForMood(slots, toFoodie, 'foodie')).toBe(2);
    });

    test('three rapid retargets keep the on-screen total continuous at every retarget frame', () => {
      const slots = ['chill', 'social', 'nature', 'active'] as const;
      let weights: MoodWeights = { target: 'chill', start: 1, frozen: {} };
      const chain: [number, 'social' | 'nature' | 'active'][] = [[0.5, 'social'], [0.3, 'nature'], [0.6, 'active']];
      for (const [held, next] of chain) {
        const before = slots.map((mood) => moodLayerWeight(weights, mood, held));
        weights = retargetWeights(weights, held, next);
        expect(slots.map((mood) => moodLayerWeight(weights, mood, 0))).toEqual(before.map((value, index) => index === slots.indexOf(next) ? expect.closeTo(value, 5) : expect.closeTo(value >= 0.02 ? value : 0, 5)));
      }
      expect(weights.target).toBe('active');
    });

    test('a slot still showing a stale mood draws nothing until its source matches', () => {
      const weights: MoodWeights = { target: 'foodie', start: 0, frozen: {} };
      expect(slotLayerWeight(weights, 'foodie', 'nature', 1)).toBe(0);
      expect(slotLayerWeight(weights, 'foodie', 'foodie', 1)).toBe(1);
    });

    test('a retarget after a slot swap that has not rendered yet continues from 0 for that mood (no pop)', () => {
      const slots = ['chill', 'social', 'nature', 'active'] as const;
      // Tap 1 chill->foodie reassigned slot 3 (was active) but React has not swapped it: it still renders 'active'.
      const assigned = ['chill', 'social', 'nature', 'foodie'] as const;
      const afterTap1: MoodWeights = { target: 'foodie', start: 0, frozen: { chill: 1 } };
      const held = 0.5;
      const drawn = (mood: (typeof slots)[number] | 'foodie') => mood === 'foodie' ? 0 : moodLayerWeight(afterTap1, mood, held);
      // Tap 2 retargets to nature: foodie is frozen at its ungated weight unless dropped.
      const naive = retargetWeights(afterTap1, held, 'nature');
      expect(naive.frozen.foodie).toBeGreaterThan(0);
      const fixed = dropUnrenderedMoods(naive, assigned, slots);
      expect(fixed.frozen.foodie).toBeUndefined();
      for (const mood of ['chill', 'social', 'nature'] as const) expect(moodLayerWeight(fixed, mood, 0)).toBeCloseTo(drawn(mood));
      // Retargeting back to the unrendered mood itself starts from 0.
      expect(dropUnrenderedMoods(retargetWeights(afterTap1, held, 'foodie'), assigned, slots).start).toBe(0);
    });

    // QA rapid script: social, nature, active, foodie at 0/150/300/450 ms of 800 ms easeInOutCubic fades.
    const ease = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
    function runRapid(count: number) {
      let slots = initialSlotMoods('chill', count);
      const rendered = slots; // every source already rendered
      let weights: MoodWeights = { target: 'chill', start: 1, frozen: {} };
      let swaps = 0;
      let lastTapAt = 0;
      for (const [at, next] of [[0, 'social'], [150, 'nature'], [300, 'active'], [450, 'foodie']] as const) {
        const held = at === 0 ? 1 : ease(Math.min(1, (at - lastTapAt) / 800));
        const before = SCENE_MOODS.map((mood) => (slots.includes(mood) ? moodLayerWeight(weights, mood, held) : 0));
        const step = retargetSlots(weights, slots, rendered, held, next);
        if (step.swapped) swaps += 1;
        weights = step.weights;
        slots = step.slots;
        const after = SCENE_MOODS.map((mood) => (slots.includes(mood) ? moodLayerWeight(weights, mood, 0) : 0));
        // Continuity at the retarget frame (frozen weights below the invisible threshold may vanish).
        SCENE_MOODS.forEach((mood, i) => expect(Math.abs(after[i] - before[i])).toBeLessThan(0.03));
        lastTapAt = at;
      }
      return { swaps, slots, weights };
    }

    test('four quick retargets with a mood per slot never re-point a slot, so nothing waits on a React commit', () => {
      const { swaps, weights } = runRapid(SCENE_MOODS.length);
      expect(swaps).toBe(0);
      expect(weights.target).toBe('foodie');
      // The last fade still starts from what was on screen and ends fully on foodie.
      expect(moodLayerWeight(weights, 'foodie', 1)).toBe(1);
    });

    test('with only four slots the fourth new mood needs a re-pointed slot (the late pop-in this guards against)', () => {
      expect(runRapid(4).swaps).toBeGreaterThan(0);
    });
  });
});
