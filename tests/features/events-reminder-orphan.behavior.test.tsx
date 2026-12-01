import { afterEach, beforeEach, describe, expect, jest, test } from '@jest/globals';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { AppState } from 'react-native';

jest.mock('@react-native-async-storage/async-storage', () => require('@react-native-async-storage/async-storage/jest/async-storage-mock'));
jest.mock('expo-notifications', () => ({
  SchedulableTriggerInputTypes: { DATE: 'date' },
  getPermissionsAsync: jest.fn(async () => ({ granted: true, canAskAgain: true })),
  requestPermissionsAsync: jest.fn(async () => ({ granted: true })),
  scheduleNotificationAsync: jest.fn(async () => 'scheduled-notification-1'),
  cancelScheduledNotificationAsync: jest.fn(async () => undefined),
  getAllScheduledNotificationsAsync: jest.fn(async () => []),
}));
jest.mock('expo-router', () => ({ router: { replace: jest.fn(), back: jest.fn() }, useLocalSearchParams: () => ({ tab: 'for-you' }) }));

import { AppBootstrapProvider } from '@/providers/app-bootstrap-provider';
import AsyncStorage from '@react-native-async-storage/async-storage';
import EventsScreen from '@/features/events/presentation/events-screen';
import { DEFAULT_STORED_APP_STATE } from '@/features/storage/storage-schema';
import * as ExpoNotifications from 'expo-notifications';
import { scheduleEventReminder, drainReminderQueue, resetReminderQueueForTests } from '@/features/events/application/event-reminders';
import { homeEvents } from '@/features/home/domain/home-events';
import { getEventStartDate } from '@/features/events/application/event-selection';

const acousticStartDate = () => getEventStartDate(homeEvents[0]!)!;
let appStateListener: ((state: string) => void) | undefined;

function resetAsyncStorageMock() {
  const storage = AsyncStorage as typeof AsyncStorage & { __INTERNAL_MOCK_STORAGE__: Record<string, string> };
  const backing = storage.__INTERNAL_MOCK_STORAGE__;
  for (const key of Object.keys(backing)) delete backing[key];
  jest.mocked(AsyncStorage.getItem).mockReset().mockImplementation(async (key) => backing[key] ?? null);
  jest.mocked(AsyncStorage.setItem).mockReset().mockImplementation(async (key, value) => { backing[key] = value; });
  jest.mocked(AsyncStorage.clear).mockReset().mockImplementation(async () => { for (const key of Object.keys(backing)) delete backing[key]; });
}

async function settleReminderRecovery() {
  await waitFor(() => expect(ExpoNotifications.getAllScheduledNotificationsAsync).toHaveBeenCalled());
  await act(async () => { await drainReminderQueue(); });
}

async function openAcousticDetails(view: typeof screen = screen) {
  await fireEvent.press(await view.findByRole('button', { name: 'Open Acoustic Evenings details' }));
}

describe('orphan reminder is recovered by eventId after Events unmounts and the app restarts', () => {
  afterEach(async () => {
    cleanup();
    await drainReminderQueue();
    await Promise.resolve();
  });

  beforeEach(async () => {
    cleanup();
    jest.restoreAllMocks();
    await drainReminderQueue();
    await Promise.resolve();
    resetReminderQueueForTests();
    resetAsyncStorageMock();
    await AsyncStorage.clear();
    jest.mocked(ExpoNotifications.getAllScheduledNotificationsAsync).mockReset().mockResolvedValue([]);
    jest.mocked(ExpoNotifications.scheduleNotificationAsync).mockReset().mockResolvedValue('scheduled-notification-1');
    jest.mocked(ExpoNotifications.cancelScheduledNotificationAsync).mockReset().mockResolvedValue(undefined);
    appStateListener = undefined;
    jest.spyOn(AppState, 'addEventListener').mockImplementation((_type, listener) => {
      appStateListener = listener as unknown as (state: string) => void;
      return { remove: jest.fn() } as unknown as ReturnType<typeof AppState.addEventListener>;
    });
  });

  test('orphan reminder is recovered by eventId after Events unmounts and the app restarts', async () => {
    await AsyncStorage.clear();
    await AsyncStorage.setItem('pulsecity:app-bootstrap:v1', JSON.stringify({
      ...DEFAULT_STORED_APP_STATE,
      savedEvents: [{ id: 'acoustic', savedAt: '2026-11-27T10:00:00.000Z', cached: { name: 'Acoustic Evenings', dateTime: 'In 3 days · 8:00 PM', venue: 'Low Tide Listening Room' } }],
    }));
    jest.spyOn(console, 'error').mockImplementation(() => undefined);
    jest.spyOn(AsyncStorage, 'setItem').mockRejectedValueOnce(new Error('disk full'));
    jest.mocked(ExpoNotifications.getAllScheduledNotificationsAsync).mockResolvedValue([]);
    const notifications = require('expo-notifications') as {
      cancelScheduledNotificationAsync: jest.MockedFunction<(notificationId: string) => Promise<void>>;
      scheduleNotificationAsync: jest.MockedFunction<() => Promise<string>>;
    };
    notifications.scheduleNotificationAsync.mockClear();
    notifications.cancelScheduledNotificationAsync.mockReset()
      .mockImplementationOnce(async () => { throw new Error('cancel failed'); })
      .mockImplementation(async () => undefined);

    const firstRun = await render(<AppBootstrapProvider><EventsScreen onNotificationsPress={jest.fn()} /></AppBootstrapProvider>);
    await openAcousticDetails(firstRun);
    await waitFor(() => expect(firstRun.getByRole('button', { name: 'Remind me for Acoustic Evenings' }).props.accessibilityState.disabled).toBe(false));
    fireEvent.press(firstRun.getByRole('button', { name: 'Remind me for Acoustic Evenings' }));
    expect(await firstRun.findByText(/tap Retry cancel to resolve it/)).toBeTruthy();
    jest.mocked(ExpoNotifications.getAllScheduledNotificationsAsync).mockResolvedValue([
      { identifier: 'scheduled-notification-1', content: { data: { eventId: 'acoustic' } }, trigger: { type: 'date', date: acousticStartDate() } } as unknown as Awaited<ReturnType<typeof ExpoNotifications.getAllScheduledNotificationsAsync>>[number],
    ]);
    jest.mocked(ExpoNotifications.getAllScheduledNotificationsAsync).mockClear();
    await firstRun.rerender(<AppBootstrapProvider key="restart"><EventsScreen onNotificationsPress={jest.fn()} /></AppBootstrapProvider>);
    const restartedRun = firstRun;
    await settleReminderRecovery();
    await openAcousticDetails(restartedRun);
    await restartedRun.findByRole('button', { name: 'Remove Acoustic Evenings' });
    expect(await restartedRun.findByRole('button', { name: 'Cancel reminder for Acoustic Evenings' })).toBeTruthy();
    expect(restartedRun.queryByRole('button', { name: 'Remind me for Acoustic Evenings' })).toBeNull();
    await waitFor(async () => {
      const stored = JSON.parse((await AsyncStorage.getItem('pulsecity:app-bootstrap:v1')) ?? 'null') as { eventReminders: unknown[] };
      expect(stored.eventReminders).toHaveLength(1);
    });
    expect(notifications.scheduleNotificationAsync).toHaveBeenCalledTimes(1);
    fireEvent.press(restartedRun.getByRole('button', { name: 'Cancel reminder for Acoustic Evenings' }));
    await waitFor(() => expect(notifications.cancelScheduledNotificationAsync).toHaveBeenCalledTimes(2));
    await waitFor(async () => {
      const stored = JSON.parse((await AsyncStorage.getItem('pulsecity:app-bootstrap:v1')) ?? 'null') as { eventReminders: unknown[] };
      expect(stored.eventReminders).toHaveLength(0);
    });
    expect(notifications.cancelScheduledNotificationAsync).toHaveBeenLastCalledWith('scheduled-notification-1');
    expect(notifications.scheduleNotificationAsync).toHaveBeenCalledTimes(1);
    await AsyncStorage.clear();
  });
});
