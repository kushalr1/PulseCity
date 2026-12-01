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

describe('unsave cancel and metadata writes fail; restart reconciles IDs, retry cancels, reschedule creates one reminder', () => {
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

  test('unsave cancel and metadata writes fail; restart reconciles IDs, retry cancels, reschedule creates one reminder', async () => {
    await AsyncStorage.clear();
    await AsyncStorage.setItem('pulsecity:app-bootstrap:v1', JSON.stringify({
      ...DEFAULT_STORED_APP_STATE,
      savedEvents: [{ id: 'acoustic', savedAt: '2026-11-27T10:00:00.000Z', cached: { name: 'Acoustic Evenings', dateTime: 'In 3 days · 8:00 PM', venue: 'Low Tide Listening Room' } }],
      eventReminders: [{ eventId: 'acoustic', notificationId: 'native-1', scheduledAt: acousticStartDate().toISOString(), cached: { name: 'Acoustic Evenings', dateTime: 'In 3 days · 8:00 PM', venue: 'Low Tide Listening Room' }, read: false }],
    }));
    let scheduledRequests = [
      { identifier: 'native-1', content: { data: { eventId: 'acoustic' } }, trigger: { type: 'date', date: acousticStartDate() } },
      { identifier: 'native-2', content: { data: { eventId: 'acoustic' } }, trigger: { type: 'date', date: acousticStartDate() } },
    ];
    jest.mocked(ExpoNotifications.getAllScheduledNotificationsAsync).mockImplementation(async () => scheduledRequests as unknown as Awaited<ReturnType<typeof ExpoNotifications.getAllScheduledNotificationsAsync>>);
    const notifications = require('expo-notifications') as {
      cancelScheduledNotificationAsync: jest.MockedFunction<(id: string) => Promise<void>>;
      scheduleNotificationAsync: jest.MockedFunction<() => Promise<string>>;
    };
    notifications.scheduleNotificationAsync.mockClear().mockImplementation(async () => {
      scheduledRequests.push({ identifier: 'native-3', content: { data: { eventId: 'acoustic' } }, trigger: { type: 'date', date: acousticStartDate() } });
      return 'native-3';
    });
    const failedCancelCalls = new Map<string, number>();
    notifications.cancelScheduledNotificationAsync.mockClear().mockImplementation(async (id) => {
      const failures = failedCancelCalls.get(id) ?? 0;
      if (id === 'native-2' && failures < 2) {
        failedCancelCalls.set(id, failures + 1);
        throw new Error('cancel failed');
      }
      scheduledRequests = scheduledRequests.filter((request) => request.identifier !== id);
    });

    const firstRun = await render(<AppBootstrapProvider><EventsScreen onNotificationsPress={jest.fn()} /></AppBootstrapProvider>);
    await openAcousticDetails();
    await settleReminderRecovery();
    await screen.findByRole('button', { name: 'Retry cancel for Acoustic Evenings' });
    jest.spyOn(console, 'error').mockImplementation(() => undefined);
    jest.spyOn(AsyncStorage, 'setItem').mockRejectedValueOnce(new Error('disk full'));
    fireEvent.press(screen.getByRole('button', { name: 'Remove Acoustic Evenings' }));
    expect(await screen.findByText(/Could not cancel every reminder or save its status/)).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Remove Acoustic Evenings' }).props.accessibilityState.selected).toBe(true);
    jest.mocked(ExpoNotifications.getAllScheduledNotificationsAsync).mockClear();
    firstRun.rerender(<AppBootstrapProvider key="retry"><EventsScreen onNotificationsPress={jest.fn()} /></AppBootstrapProvider>);
    await settleReminderRecovery();
    await openAcousticDetails();
    expect(await screen.findByRole('button', { name: 'Cancel reminder for Acoustic Evenings' })).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Remind me for Acoustic Evenings' })).toBeNull();
    const cancelCallsBeforeRetry = notifications.cancelScheduledNotificationAsync.mock.calls.length;
    expect(notifications.cancelScheduledNotificationAsync.mock.calls.slice(0, cancelCallsBeforeRetry).map(([id]) => id)).toContain('native-2');
    await act(async () => {
      fireEvent.press(screen.getByRole('button', { name: 'Cancel reminder for Acoustic Evenings' }));
      await new Promise((resolve) => setTimeout(resolve, 20));
    });
    await waitFor(() => expect(notifications.cancelScheduledNotificationAsync.mock.calls.length).toBeGreaterThanOrEqual(cancelCallsBeforeRetry + 1));
    expect(notifications.cancelScheduledNotificationAsync.mock.calls.slice(cancelCallsBeforeRetry).map(([id]) => id)).toContain('native-1');
    await waitFor(async () => {
      const stored = JSON.parse((await AsyncStorage.getItem('pulsecity:app-bootstrap:v1')) ?? 'null') as { eventReminders: unknown[] };
      expect(stored.eventReminders).toHaveLength(0);
    });
    const reconciledStorage = JSON.parse((await AsyncStorage.getItem('pulsecity:app-bootstrap:v1')) ?? 'null') as { savedEvents: unknown[]; eventReminders: unknown[] };
    expect(reconciledStorage.savedEvents).toHaveLength(1);
    const rescheduled = await scheduleEventReminder(homeEvents.find(({ id }) => id === 'acoustic')!, ['acoustic']);
    expect(rescheduled.status).toBe('scheduled');
    expect(notifications.scheduleNotificationAsync).toHaveBeenCalledTimes(1);
    expect(scheduledRequests.map(({ identifier }) => identifier)).toEqual(['native-3']);
  });
});
