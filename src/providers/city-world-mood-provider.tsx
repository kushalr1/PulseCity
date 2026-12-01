import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState, startTransition, type PropsWithChildren } from 'react';
import { cancelAnimation, Easing, runOnUI, useReducedMotion, useSharedValue, withTiming, type SharedValue } from 'react-native-reanimated';

import type { PlaceMood } from '@/features/places/domain/place';

export const MOOD_TRANSITION_MS = 800;

type MoodTransition = { id: number; from: PlaceMood | null; to: PlaceMood; /** True when the UI-thread start waits for a React commit (City World). */ deferred: boolean };

type CityWorldMoodValue = {
  mood: PlaceMood;
  /** Mood being faded out, or null when no transition is running. */
  transitionFromMood: PlaceMood | null;
  setMood: (mood: PlaceMood) => void;
  beginMoodTransition: (mood: PlaceMood) => void;
  /** Eased 0→1 progress of the active transition (1 when idle). */
  progress: SharedValue<number>;
  /** React-side id of the latest transition; layers rendered for it carry this id. */
  transitionId: number;
  /** UI-thread id of the transition `progress` currently belongs to. */
  activeTransitionId: SharedValue<number>;
  /** UI-thread progress value at the instant the active transition took over (what was on screen). */
  heldAtActivation: SharedValue<number>;
  /** UI-thread copy of the latest chosen mood, readable in the same frame as the press. */
  targetMood: SharedValue<PlaceMood>;
};

const CityWorldMoodContext = createContext<CityWorldMoodValue | null>(null);

/* Shared-value writes run the mood animation on the UI thread by design. */
/* eslint react-hooks/immutability: off */

export function CityWorldMoodProvider({ children }: PropsWithChildren) {
  const [mood, setMoodState] = useState<PlaceMood>('chill');
  const moodRef = useRef<PlaceMood>('chill');
  const idRef = useRef(0);
  const finishTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const reduceMotion = useReducedMotion();
  const [transition, setTransition] = useState<MoodTransition>({ id: 0, from: null, to: 'chill', deferred: false });
  const progress = useSharedValue(1);
  const activeTransitionId = useSharedValue(0);
  const heldAtActivation = useSharedValue(1);
  const targetMood = useSharedValue<PlaceMood>('chill');

  // One UI-thread step: freeze what is on screen, publish the target and id, restart the eased progress.
  const activateOnUI = useCallback((id: number, to: PlaceMood, duration: number) => {
    runOnUI((nextId: number, nextMood: PlaceMood, ms: number) => {
      'worklet';
      cancelAnimation(progress);
      heldAtActivation.value = progress.value;
      targetMood.value = nextMood;
      activeTransitionId.value = nextId;
      progress.value = 0;
      progress.value = withTiming(1, { duration: ms, easing: Easing.inOut(Easing.cubic) });
    })(id, to, duration);
  }, [activeTransitionId, heldAtActivation, progress, targetMood]);

  const finishAfter = useCallback((id: number, duration: number) => {
    if (finishTimer.current) clearTimeout(finishTimer.current);
    finishTimer.current = setTimeout(() => {
      startTransition(() => setTransition((current) => (current.id === id ? { ...current, from: null } : current)));
    }, duration);
  }, []);

  // Home chips: the fade starts on the UI thread inside the press handler. React state (chip selection,
  // labels) follows as a non-blocking transition, so the heavy Home re-render never delays the first frame.
  const beginMoodTransition = useCallback((nextMood: PlaceMood) => {
    if (nextMood === moodRef.current) return;
    const from = moodRef.current;
    const id = ++idRef.current;
    const duration = reduceMotion ? 0 : MOOD_TRANSITION_MS;
    moodRef.current = nextMood;
    activateOnUI(id, nextMood, duration);
    finishAfter(id, duration);
    startTransition(() => {
      setMoodState(nextMood);
      setTransition({ id, from, to: nextMood, deferred: false });
    });
  }, [activateOnUI, finishAfter, reduceMotion]);

  // City World: its incoming layers commit with React, so the start waits for that commit (layout effect below).
  const setMood = useCallback((nextMood: PlaceMood) => {
    if (nextMood === moodRef.current) return;
    cancelAnimation(progress);
    const from = moodRef.current;
    const id = ++idRef.current;
    moodRef.current = nextMood;
    setMoodState(nextMood);
    setTransition({ id, from, to: nextMood, deferred: true });
  }, [progress]);

  const transitionId = transition.id;
  useLayoutEffect(() => {
    if (transitionId === 0 || !transition.deferred) return;
    const duration = reduceMotion ? 0 : MOOD_TRANSITION_MS;
    activateOnUI(transitionId, transition.to, duration);
    finishAfter(transitionId, duration);
  }, [activateOnUI, finishAfter, reduceMotion, transition.deferred, transition.to, transitionId]);
  useEffect(() => () => { if (finishTimer.current) clearTimeout(finishTimer.current); }, []);

  const value = useMemo<CityWorldMoodValue>(() => ({
    mood,
    transitionFromMood: transition.from,
    setMood,
    beginMoodTransition,
    progress,
    transitionId,
    activeTransitionId,
    heldAtActivation,
    targetMood,
  }), [activeTransitionId, heldAtActivation, beginMoodTransition, mood, progress, setMood, targetMood, transition.from, transitionId]);
  return <CityWorldMoodContext.Provider value={value}>{children}</CityWorldMoodContext.Provider>;
}

export function useCityWorldMood(): CityWorldMoodValue {
  const value = useContext(CityWorldMoodContext);
  const fallbackProgress = useSharedValue(1);
  const fallbackId = useSharedValue(0);
  const fallbackHeld = useSharedValue(1);
  const fallbackTarget = useSharedValue<PlaceMood>('chill');
  return value ?? { mood: 'chill', transitionFromMood: null, setMood: () => undefined, beginMoodTransition: () => undefined, progress: fallbackProgress, transitionId: 0, activeTransitionId: fallbackId, heldAtActivation: fallbackHeld, targetMood: fallbackTarget };
}
