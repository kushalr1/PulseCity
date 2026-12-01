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

describe('TC-17 OS schedule is truth and duplicate or unsaved native reminders are cancelled', () => {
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

  test('TC-17 OS schedule is truth and duplicate or unsaved native reminders are cancelled', async () => {
    await AsyncStorage.setItem('pulsecity:app-bootstrap:v1', JSON.stringify({
      ...DEFAULT_STORED_APP_STATE,
      savedEvents: [{ id: 'acoustic', savedAt: '2026-11-27T10:00:00.000Z', cached: { name: 'Acoustic Evenings', dateTime: 'In 3 days · 8:00 PM', venue: 'Low Tide Listening Room' } }],
      eventReminders: [{ eventId: 'acoustic', notificationId: 'stale-cache-id', scheduledAt: acousticStartDate().toISOString(), cached: { name: 'Old cache title', dateTime: 'old', venue: 'old' }, read: false }],
    }));
    jest.mocked(ExpoNotifications.getAllScheduledNotificationsAsync).mockResolvedValue([
      { identifier: 'keep-acoustic', content: { data: { eventId: 'acoustic' } }, trigger: { type: 'date', date: acousticStartDate() } },
      { identifier: 'extra-acoustic', content: { data: { eventId: 'acoustic' } }, trigger: { type: 'date', date: acousticStartDate() } },
      { identifier: 'unsaved-open-mic', content: { data: { eventId: 'open-mic' } }, trigger: { type: 'date', date: new Date(Date.now() + 86400000) } },
    ] as unknown as Awaited<ReturnType<typeof ExpoNotifications.getAllScheduledNotificationsAsync>>);
    await render(<AppBootstrapProvider><EventsScreen onNotificationsPress={jest.fn()} /></AppBootstrapProvider>);
    await openAcousticDetails();
    await settleReminderRecovery();
    expect(await screen.findByRole('button', { name: 'Cancel reminder for Acoustic Evenings' })).toBeTruthy();
    await waitFor(() => expect(ExpoNotifications.cancelScheduledNotificationAsync).toHaveBeenCalledWith('extra-acoustic'));
    expect(ExpoNotifications.cancelScheduledNotificationAsync).toHaveBeenCalledWith('unsaved-open-mic');
    const saved = JSON.parse((await AsyncStorage.getItem('pulsecity:app-bootstrap:v1')) ?? 'null') as { eventReminders: Array<{ notificationId: string; cached: { name: string } }> };
    expect(saved.eventReminders).toEqual(expect.arrayContaining([expect.objectContaining({ notificationId: 'keep-acoustic', cached: expect.objectContaining({ name: 'Acoustic Evenings' }) })]));
    expect(saved.eventReminders).toHaveLength(1);
  });
});
