import { describe, expect, jest, test } from '@jest/globals';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react-native';

jest.mock('@react-native-async-storage/async-storage', () => require('@react-native-async-storage/async-storage/jest/async-storage-mock'));

import { AppText } from '@/components/ui/app-text';
import { loadAppBootstrapState, mergeHydratedBootstrapState } from '@/providers/app-bootstrap';
import { AppBootstrapProvider, useAppBootstrap } from '@/providers/app-bootstrap-provider';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { decodeStoredAppState } from '@/features/storage/storage-schema';

describe('app bootstrap', () => {
  test('migrates version 1 data without losing existing saves or preferences', () => {
    const migrated = decodeStoredAppState(JSON.stringify({
      version: 1,
      selectedArea: { name: 'Sector 29', city: 'Gurugram' },
      demoSignedIn: true,
      theme: 'winter',
      savedPlaces: [{ id: 'place-1', savedAt: '2026-11-26T10:00:00Z', cached: { name: 'Cafe', category: 'Cafés', area: 'Sector 29' } }],
      savedEvents: [{ id: 'event-1', savedAt: '2026-11-26T10:00:00Z', cached: { name: 'Music', dateTime: 'Tomorrow · 8:00 PM', venue: 'Room' } }],
    }));
    expect(migrated.version).toBe(2);
    expect(migrated.savedPlaces.map(({ id }) => id)).toEqual(['place-1']);
    expect(migrated.savedEvents.map(({ id }) => id)).toEqual(['event-1']);
    expect(migrated.notificationPreferences).toEqual({ forYouEnabled: false, forYouCategories: [] });
    expect(migrated.eventReminders).toEqual([]);
  });

  test('late hydration merges pending notification preferences and reminder records', () => {
    const hydrated = {
      selectedArea: { name: 'Sector 29', city: 'Gurugram' }, savedPlaceIds: [], savedEventIds: ['old'],
      savedPlaces: [], savedEvents: [{ id: 'old', savedAt: '2026-11-26T10:00:00Z', cached: { name: 'Old', dateTime: 'Today · 8:00 PM', venue: 'Room' } }],
      demoSignedIn: false, theme: 'city' as const,
      notificationPreferences: { forYouEnabled: false, forYouCategories: [] },
      eventReminders: [{ eventId: 'old', notificationId: 'n-old', scheduledAt: '2026-11-27T20:00:00Z', cached: { name: 'Old', dateTime: 'Today · 8:00 PM', venue: 'Room' }, read: true }],
    };
    const merged = mergeHydratedBootstrapState(hydrated, {
      notificationPreferences: { forYouEnabled: true, forYouCategories: ['Music'] },
      eventReminders: [{ eventId: 'new', notificationId: 'n-new', scheduledAt: '2026-11-28T20:00:00Z', cached: { name: 'New', dateTime: 'Tomorrow · 8:00 PM', venue: 'Hall' }, read: false }],
    });
    expect(merged.notificationPreferences).toEqual({ forYouEnabled: true, forYouCategories: ['Music'] });
    expect(merged.eventReminders.map(({ eventId }) => eventId).sort()).toEqual(['new', 'old']);
  });

  test('uses safe defaults and logs when storage hydration fails', async () => {
    const error = new Error('storage unavailable');
    const logger = jest.fn();

    const state = await loadAppBootstrapState(
      async () => { throw error; },
      logger,
    );

    expect(state.selectedArea).toEqual({ name: 'Sector 29', city: 'Gurugram' });
    expect(state.savedPlaceIds).toEqual([]);
    expect(state.savedEventIds).toEqual([]);
    expect(logger).toHaveBeenCalledWith('PulseCity storage hydration failed; starting with defaults.', error);
  });

  test('uses safe defaults instead of waiting forever for storage', async () => {
    const logger = jest.fn();
    const state = await loadAppBootstrapState(() => new Promise(() => {}), logger, 5);

    expect(state.selectedArea).toEqual({ name: 'Sector 29', city: 'Gurugram' });
    expect(state.savedPlaceIds).toEqual([]);
    expect(state.savedEventIds).toEqual([]);
    expect(logger).toHaveBeenCalledTimes(1);
  });

  test('does not persist timeout defaults and merges late stored saves with saves made meanwhile', async () => {
    let finishRead!: (value: string | null) => void;
    const log = jest.spyOn(console, 'error').mockImplementation(() => undefined);
    jest.spyOn(AsyncStorage, 'getItem').mockImplementation(() => new Promise((resolve) => { finishRead = resolve; }));
    const setItem = jest.spyOn(AsyncStorage, 'setItem').mockResolvedValue(undefined);

    function Harness() {
      const { state, updateState } = useAppBootstrap();
      if (!state) return null;
      return (
        <>
          <AppText>{state.selectedArea.name}</AppText>
          <AppText>{state.savedPlaces.map((place) => place.id).join(',')}</AppText>
          <AppText>{state.savedEvents.map((event) => event.id).join(',')}</AppText>
          <AppText>{state.theme}</AppText>
          <AppText>{String(state.demoSignedIn)}</AppText>
          <AppText accessibilityRole="button" onPress={() => updateState({ savedPlaces: [{ id: 'new', savedAt: '2026-11-23T10:00:00Z', cached: { name: 'New', category: 'Cafe', area: 'Sector 29' } }], savedPlaceIds: ['new'] })}>
            Save during hydration
          </AppText>
        </>
      );
    }

    render(<AppBootstrapProvider hydrationTimeoutMs={5}><Harness /></AppBootstrapProvider>);
    await waitFor(() => expect(screen.getByText('Sector 29')).toBeTruthy());
    await fireEvent.press(screen.getByText('Save during hydration'));

    expect(setItem).not.toHaveBeenCalled();

    await act(async () => finishRead(JSON.stringify({
      version: 1,
      selectedArea: { name: 'Cyber City', city: 'Gurugram' },
      demoSignedIn: true,
      theme: 'winter',
      savedPlaces: [{ id: 'old', savedAt: '2026-11-22T10:00:00Z', cached: { name: 'Old', category: 'Cafe', area: 'Sector 29' } }],
      savedEvents: [{ id: 'event-1', savedAt: '2026-11-22T10:00:00Z', cached: { name: 'Event', dateTime: '2026-11-24T19:00:00Z', venue: 'Studio' } }],
    })));

    await waitFor(() => expect(setItem).toHaveBeenCalledTimes(1));
    const saved = JSON.parse(setItem.mock.calls[0][1]);
    expect(saved.selectedArea.name).toBe('Cyber City');
    expect(saved.demoSignedIn).toBe(true);
    expect(saved.theme).toBe('winter');
    expect(saved.savedPlaces.map((place: { id: string }) => place.id).sort()).toEqual(['new', 'old']);
    expect(saved.savedEvents.map((event: { id: string }) => event.id)).toEqual(['event-1']);
    expect(saved.version).toBe(2);
    log.mockRestore();
  });

  test('renders currency and punctuation glyphs with Inter Tight', async () => {
    const view = await render(<AppText>₹ ≈ ·</AppText>);

    expect(view.getByText('₹ ≈ ·').props.style).toEqual(
      expect.arrayContaining([expect.objectContaining({ fontFamily: 'InterTight_400Regular' })]),
    );
  });
});
