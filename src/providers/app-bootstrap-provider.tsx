import AsyncStorage from '@react-native-async-storage/async-storage';
import { AppState } from 'react-native';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type PropsWithChildren } from 'react';
import { recoverScheduledReminders, type ReminderRecoveryResult } from '@/features/events/application/event-reminders';

import { decodeStoredAppState, type StoredAppState } from '@/features/storage/storage-schema';
import {
  beginAppBootstrapHydration,
  mergeBootstrapUpdate,
  mergeHydratedBootstrapState,
  type AppBootstrapState,
} from '@/providers/app-bootstrap';

const STORAGE_KEY = 'pulsecity:app-bootstrap:v1';
type AppBootstrapContextValue = {
  state: AppBootstrapState | null;
  ready: boolean;
  updateState: (patch: Partial<AppBootstrapState>) => Promise<boolean>;
  getCurrentState: () => AppBootstrapState | null;
  reminderRecovery: ReminderRecoveryResult | null;
};
const AppBootstrapContext = createContext<AppBootstrapContextValue | null>(null);

type AppBootstrapProviderProps = PropsWithChildren<{ hydrationTimeoutMs?: number }>;

export function AppBootstrapProvider({ children, hydrationTimeoutMs = 1500 }: AppBootstrapProviderProps) {
  const [state, setState] = useState<AppBootstrapState | null>(null);
  const stateRef = useRef<AppBootstrapState | null>(null);
  const pendingPatchRef = useRef<Partial<AppBootstrapState>>({});
  const hydrationSucceededRef = useRef(false);
  const migrationNeededRef = useRef(false);
  const recoveryPassRef = useRef(0);
  const latestRecoveryPassRef = useRef(0);
  const [reminderRecovery, setReminderRecovery] = useState<ReminderRecoveryResult | null>(null);

  const publishState = useCallback((nextState: AppBootstrapState) => {
    stateRef.current = nextState;
    setState(nextState);
  }, []);

  const updateState = useCallback((patch: Partial<AppBootstrapState>) => {
    const current = stateRef.current;
    if (!current) return Promise.resolve(false);
    pendingPatchRef.current = { ...pendingPatchRef.current, ...patch };
    const next = mergeBootstrapUpdate(current, patch);
    publishState(next);
    if (hydrationSucceededRef.current) return persistState(next);
    return Promise.resolve(false);
  }, [publishState]);

  const getCurrentState = useCallback(() => stateRef.current, []);

  const runReminderRecovery = useCallback(() => {
    if (!hydrationSucceededRef.current) return;
    const passId = ++recoveryPassRef.current;
    latestRecoveryPassRef.current = passId;
    setReminderRecovery(null);
    void recoverScheduledReminders(passId, getCurrentState, updateState).then((result) => {
      if (result && latestRecoveryPassRef.current === passId) setReminderRecovery(result);
      else if (!result && latestRecoveryPassRef.current === passId) {
        setReminderRecovery({ passId, finished: true, status: 'failed', activeEventIds: [], unresolvedIds: {}, message: 'Reminder recovery is already running for this event.' });
      }
    }).catch(() => {
      if (latestRecoveryPassRef.current === passId) setReminderRecovery({ passId, finished: true, status: 'failed', activeEventIds: [], unresolvedIds: {}, message: 'Could not check existing local reminders.' });
    });
  }, [getCurrentState, updateState]);

  useEffect(() => {
    let active = true;
    const hydration = beginAppBootstrapHydration(async () => {
      const raw = await AsyncStorage.getItem(STORAGE_KEY);
      if (raw !== null) {
        try { migrationNeededRef.current = JSON.parse(raw).version !== 2; } catch { migrationNeededRef.current = false; }
      }
      const stored = decodeStoredAppState(raw);
      return toBootstrapState(stored);
    }, undefined, hydrationTimeoutMs);

    void hydration.initialState.then((initialState) => {
      if (active && stateRef.current === null) publishState(initialState);
    });

    void hydration.hydratedState.then((hydratedState) => {
      if (!active || !hydratedState) return;
      hydrationSucceededRef.current = true;
      const merged = mergeHydratedBootstrapState(hydratedState, pendingPatchRef.current);
      const hadPendingChanges = Object.keys(pendingPatchRef.current).length > 0;
      pendingPatchRef.current = {};
      publishState(merged);
      if (hadPendingChanges || migrationNeededRef.current) void persistState(merged);
      migrationNeededRef.current = false;
      runReminderRecovery();
    });

    return () => { active = false; };
  }, [hydrationTimeoutMs, publishState, runReminderRecovery]);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (nextState) => {
      if (nextState === 'active') runReminderRecovery();
    });
    return () => subscription.remove();
  }, [runReminderRecovery]);

  const value = useMemo(() => ({ state, ready: state !== null, updateState, getCurrentState, reminderRecovery }), [state, updateState, getCurrentState, reminderRecovery]);
  return <AppBootstrapContext.Provider value={value}>{children}</AppBootstrapContext.Provider>;
}

async function persistState(next: AppBootstrapState) {
  const stored: StoredAppState = {
    version: 2,
    selectedArea: next.selectedArea,
    demoSignedIn: next.demoSignedIn,
    theme: next.theme,
    savedPlaces: next.savedPlaces,
    savedEvents: next.savedEvents,
    notificationPreferences: next.notificationPreferences,
    eventReminders: next.eventReminders,
  };
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(stored));
    return true;
  } catch (error) {
    console.error('PulseCity storage write failed.', error);
    return false;
  }
}

function toBootstrapState(stored: StoredAppState): AppBootstrapState {
  return {
    selectedArea: stored.selectedArea,
    savedPlaceIds: stored.savedPlaces.map((item) => item.id),
    savedEventIds: stored.savedEvents.map((item) => item.id),
    savedPlaces: stored.savedPlaces,
    savedEvents: stored.savedEvents,
    demoSignedIn: stored.demoSignedIn,
    theme: stored.theme,
    notificationPreferences: stored.notificationPreferences,
    eventReminders: stored.eventReminders,
  };
}

export function useAppBootstrap() {
  const context = useContext(AppBootstrapContext);
  if (!context) throw new Error('useAppBootstrap must be used inside AppBootstrapProvider');
  return context;
}
