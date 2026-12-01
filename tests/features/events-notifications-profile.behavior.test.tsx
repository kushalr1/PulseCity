import { afterEach, beforeEach, describe, expect, jest, test } from '@jest/globals';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react-native';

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
import NotificationsScreen from '@/features/events/presentation/notifications-screen';
import EventsScreen from '@/features/events/presentation/events-screen';
import ProfileScreen from '@/features/profile/presentation/profile-screen';
import DemoSignInScreen from '@/features/profile/presentation/demo-sign-in-screen';
import { DEFAULT_STORED_APP_STATE } from '@/features/storage/storage-schema';
import NotificationsRoute from '@/app/notifications';
import * as ExpoNotifications from 'expo-notifications';
import { scheduleEventReminder } from '@/features/events/application/event-reminders';
import { homeEvents } from '@/features/home/domain/home-events';
import { getEventStartDate } from '@/features/events/application/event-selection';
import { drainReminderQueue, enqueueReminderWork, resetReminderQueueForTests } from '@/features/events/application/event-reminders';
import { AppState } from 'react-native';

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
  await act(async () => {
    for (let attempt = 0; attempt < 10 && !jest.mocked(ExpoNotifications.getAllScheduledNotificationsAsync).mock.calls.length; attempt += 1) {
      await Promise.resolve();
    }
    await drainReminderQueue();
    await Promise.resolve();
  });
  expect(ExpoNotifications.getAllScheduledNotificationsAsync).toHaveBeenCalled();
}

async function openAcousticDetails() {
  await fireEvent.press(await screen.findByRole('button', { name: 'Open Acoustic Evenings details' }));
}

async function pressAndWait(element: ReturnType<typeof screen.getByRole>, assertion: () => unknown) {
  await act(async () => { fireEvent.press(element); });
  await waitFor(assertion);
}

function mockDiskFullStorageWrite() {
  jest.spyOn(console, 'error').mockImplementation(() => undefined);
  jest.spyOn(AsyncStorage, 'setItem').mockRejectedValueOnce(new Error('disk full'));
}

describe('events, notifications and demo profile', () => {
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

  test('Events filters categories, saves events, and has a separate Past state', async () => {
    await render(<AppBootstrapProvider><EventsScreen onNotificationsPress={jest.fn()} /></AppBootstrapProvider>);
    await waitFor(() => expect(screen.getByRole('button', { name: 'Save Acoustic Evenings' })).toBeTruthy());
    expect(screen.getByText('Acoustic Evenings')).toBeTruthy();
    expect(screen.getByText('MUSIC · UNDER ₹500')).toBeTruthy();
    expect(screen.getByText('Mon, 30 Nov · 8:00 PM')).toBeTruthy();
    expect(screen.getByText('Open Mic Comedy Night')).toBeTruthy();
    await pressAndWait(screen.getByRole('button', { name: 'Comedy' }), () => expect(screen.queryByText('Acoustic Evenings')).toBeNull());
    expect(screen.getByText('Open Mic Comedy Night')).toBeTruthy();
    await pressAndWait(screen.getByRole('button', { name: 'Save Open Mic Comedy Night' }), () => expect(screen.getByRole('button', { name: 'Remove Open Mic Comedy Night' }).props.accessibilityState.selected).toBe(true));
    await pressAndWait(screen.getByRole('button', { name: 'View past saved events' }), () => expect(screen.getByRole('button', { name: 'Back to upcoming' })).toBeTruthy());
    expect(screen.getByText('No past saved events')).toBeTruthy();
  });

  test('Events uses the approved light prototype hierarchy and truthful demo copy', async () => {
    await render(<AppBootstrapProvider><EventsScreen onNotificationsPress={jest.fn()} /></AppBootstrapProvider>);
    expect(await screen.findByRole('header', { name: 'Events' })).toBeTruthy();
    expect(screen.getByText('Gurugram · Sector 29')).toBeTruthy();
    expect(screen.getByText('What’s on around the city · demo listings')).toBeTruthy();
    for (const label of ['Today', 'This weekend', 'Free', 'Under ₹500', 'All types', 'Music', 'Food', 'Workshop', 'Price and who it suits are organiser-listed in this demo.', 'Featured']) {
      expect(screen.getAllByText(label).length).toBeGreaterThan(0);
    }
    expect(screen.getByText('Acoustic Evenings')).toBeTruthy();
    expect(screen.getByText('Demo data')).toBeTruthy();
    expect(screen.queryByText('Happening around you.')).toBeNull();
  });

  test('For you starts off and only shows suggestions after opt-in and category choice', async () => {
    await render(<AppBootstrapProvider><NotificationsScreen /></AppBootstrapProvider>);
    await pressAndWait(screen.getByTestId('notifications-tab-for-you'), () => expect(screen.getByText('Suggestions are off')).toBeTruthy());
    expect(screen.getByRole('switch').props.accessibilityState.disabled).toBe(true);
    await pressAndWait(screen.getByTestId('for-you-category-Music'), () => expect(screen.getByRole('switch').props.accessibilityState.disabled).toBe(false));
    await pressAndWait(screen.getByRole('switch'), () => expect(screen.getByText('Acoustic Evenings')).toBeTruthy());
    expect(screen.getByTestId('for-you-category-Music')).toBeTruthy();
    expect(screen.getByText('DEMO SUGGESTION')).toBeTruthy();
    await pressAndWait(screen.getByRole('switch'), () => expect(screen.getByText('Suggestions are off')).toBeTruthy());
    await pressAndWait(screen.getByTestId('notifications-tab-updates'), () => expect(screen.getByText('No event reminders yet')).toBeTruthy());
  });

  test('Profile notification settings opens directly on the For you tab', async () => {
    await render(<AppBootstrapProvider><NotificationsRoute /></AppBootstrapProvider>);
    await waitFor(() => expect(screen.getByRole('tab', { name: 'For you' }).props.accessibilityState.selected).toBe(true));
    expect(screen.getByText('Choose event interests')).toBeTruthy();
  });

  test('opening a reminder marks only that reminder read', async () => {
    await AsyncStorage.clear();
    await AsyncStorage.setItem('pulsecity:app-bootstrap:v1', JSON.stringify({
      ...DEFAULT_STORED_APP_STATE,
      savedEvents: [
        { id: 'acoustic', savedAt: '2026-11-27T10:00:00.000Z', cached: { name: 'Acoustic Evenings', dateTime: 'In 3 days · 8:00 PM', venue: 'Low Tide Listening Room' } },
        { id: 'open-mic', savedAt: '2026-11-27T10:00:00.000Z', cached: { name: 'Open Mic Comedy Night', dateTime: 'Tomorrow · 8:30 PM', venue: 'Pinwheel Game Café' } },
      ],
      eventReminders: [
        { eventId: 'acoustic', notificationId: 'n1', scheduledAt: acousticStartDate().toISOString(), cached: { name: 'First reminder', dateTime: 'Today · 7:00 PM', venue: 'Studio' }, read: false },
        { eventId: 'open-mic', notificationId: 'n2', scheduledAt: getEventStartDate(homeEvents[2]!)!.toISOString(), cached: { name: 'Second reminder', dateTime: 'Tomorrow · 8:30 PM', venue: 'Hall' }, read: false },
      ],
    }));
    jest.mocked(ExpoNotifications.getAllScheduledNotificationsAsync).mockResolvedValue([
      { identifier: 'n1', content: { data: { eventId: 'acoustic' } }, trigger: { type: 'date', date: acousticStartDate() } },
      { identifier: 'n2', content: { data: { eventId: 'open-mic' } }, trigger: { type: 'date', date: getEventStartDate(homeEvents[2]!) } },
    ] as unknown as Awaited<ReturnType<typeof ExpoNotifications.getAllScheduledNotificationsAsync>>);
    await render(<AppBootstrapProvider><NotificationsScreen /></AppBootstrapProvider>);
    const first = await screen.findByTestId('reminder-acoustic');
    const second = screen.getByTestId('reminder-open-mic');
    await pressAndWait(first, () => expect(screen.getByTestId('reminder-acoustic').props.accessibilityState.selected).toBe(true));
    expect(second.props.accessibilityState.selected).toBe(false);
    expect(screen.getByLabelText('Read reminder for First reminder')).toBeTruthy();
    expect(screen.getByLabelText('Unread reminder for Second reminder')).toBeTruthy();
  });

  test('failed read-state persistence restores unread state and explains how to retry', async () => {
    await AsyncStorage.clear();
    await AsyncStorage.setItem('pulsecity:app-bootstrap:v1', JSON.stringify({
      ...DEFAULT_STORED_APP_STATE,
      savedEvents: [{ id: 'acoustic', savedAt: '2026-11-27T10:00:00.000Z', cached: { name: 'Acoustic Evenings', dateTime: 'In 3 days · 8:00 PM', venue: 'Low Tide Listening Room' } }],
      eventReminders: [{ eventId: 'acoustic', notificationId: 'n1', scheduledAt: acousticStartDate().toISOString(), cached: { name: 'First reminder', dateTime: 'Today · 7:00 PM', venue: 'Studio' }, read: false }],
    }));
    jest.mocked(ExpoNotifications.getAllScheduledNotificationsAsync).mockResolvedValue([
      { identifier: 'n1', content: { data: { eventId: 'acoustic' } }, trigger: { type: 'date', date: acousticStartDate() } },
    ] as unknown as Awaited<ReturnType<typeof ExpoNotifications.getAllScheduledNotificationsAsync>>);
    mockDiskFullStorageWrite();
    await render(<AppBootstrapProvider><NotificationsScreen /></AppBootstrapProvider>);
    await pressAndWait(await screen.findByTestId('reminder-acoustic'), () => expect(screen.getByText(/Could not save the read status/)).toBeTruthy());
    expect(screen.getByLabelText('Unread reminder for First reminder')).toBeTruthy();
  });

  test('failed For you save write restores the previous bookmark and explains failure', async () => {
    await AsyncStorage.clear();
    await AsyncStorage.setItem('pulsecity:app-bootstrap:v1', JSON.stringify({
      ...DEFAULT_STORED_APP_STATE,
      notificationPreferences: { forYouEnabled: true, forYouCategories: ['Music'] },
      savedEvents: [],
    }));
    mockDiskFullStorageWrite();
    await render(<AppBootstrapProvider><NotificationsScreen initialTab="for-you" /></AppBootstrapProvider>);
    const save = await screen.findByRole('button', { name: 'Save Acoustic Evenings' });
    await pressAndWait(save, () => expect(screen.getByText(/Could not save this event change/)).toBeTruthy());
    expect(screen.getByRole('button', { name: 'Save Acoustic Evenings' }).props.accessibilityState.selected).toBe(false);
  });

  test('failed For you unsave write restores the saved bookmark and explains failure', async () => {
    await AsyncStorage.clear();
    await AsyncStorage.setItem('pulsecity:app-bootstrap:v1', JSON.stringify({
      ...DEFAULT_STORED_APP_STATE,
      notificationPreferences: { forYouEnabled: true, forYouCategories: ['Music'] },
      savedEvents: [{ id: 'acoustic', savedAt: '2026-11-27T10:00:00.000Z', cached: { name: 'Acoustic Evenings', dateTime: 'In 3 days · 8:00 PM', venue: 'Low Tide Listening Room' } }],
    }));
    mockDiskFullStorageWrite();
    await render(<AppBootstrapProvider><NotificationsScreen initialTab="for-you" /></AppBootstrapProvider>);
    const remove = await screen.findByRole('button', { name: 'Remove Acoustic Evenings' });
    expect(remove.props.accessibilityState.selected).toBe(true);
    await pressAndWait(screen.getByRole('button', { name: 'Remove Acoustic Evenings' }), () => expect(screen.getByText(/Could not save this event change/)).toBeTruthy());
    expect(screen.getByRole('button', { name: 'Remove Acoustic Evenings' }).props.accessibilityState.selected).toBe(true);
  });

  test('failed reminder metadata persistence cancels the native reminder and leaves no reminder action active', async () => {
    await AsyncStorage.clear();
    await AsyncStorage.setItem('pulsecity:app-bootstrap:v1', JSON.stringify({
      ...DEFAULT_STORED_APP_STATE,
      savedEvents: [{ id: 'acoustic', savedAt: '2026-11-27T10:00:00.000Z', cached: { name: 'Acoustic Evenings', dateTime: 'In 3 days · 8:00 PM', venue: 'Low Tide Listening Room' } }],
    }));
    mockDiskFullStorageWrite();
    const notifications = require('expo-notifications') as {
      cancelScheduledNotificationAsync: jest.MockedFunction<(notificationId: string) => Promise<void>>;
      scheduleNotificationAsync: jest.MockedFunction<() => Promise<string>>;
    };
    notifications.cancelScheduledNotificationAsync.mockClear();
    await render(<AppBootstrapProvider><EventsScreen onNotificationsPress={jest.fn()} /></AppBootstrapProvider>);
    await openAcousticDetails();
    await waitFor(() => expect(screen.getByRole('button', { name: 'Remind me for Acoustic Evenings' }).props.accessibilityState.disabled).toBe(false));
    await pressAndWait(screen.getByRole('button', { name: 'Remind me for Acoustic Evenings' }), () => expect(screen.getByText(/No reminder remains scheduled/)).toBeTruthy());
    expect(notifications.cancelScheduledNotificationAsync).toHaveBeenCalledWith('scheduled-notification-1');
    expect(screen.getByRole('button', { name: 'Remind me for Acoustic Evenings' })).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Cancel reminder for Acoustic Evenings' })).toBeNull();
  });

  test('failed reminder cancellation keeps its ID actionable and prevents duplicate scheduling', async () => {
    await AsyncStorage.clear();
    await AsyncStorage.setItem('pulsecity:app-bootstrap:v1', JSON.stringify({
      ...DEFAULT_STORED_APP_STATE,
      savedEvents: [{ id: 'acoustic', savedAt: '2026-11-27T10:00:00.000Z', cached: { name: 'Acoustic Evenings', dateTime: 'In 3 days · 8:00 PM', venue: 'Low Tide Listening Room' } }],
    }));
    mockDiskFullStorageWrite();
    const notifications = require('expo-notifications') as { cancelScheduledNotificationAsync: jest.Mock; scheduleNotificationAsync: jest.Mock };
    notifications.scheduleNotificationAsync.mockClear();
    notifications.cancelScheduledNotificationAsync.mockReset()
      .mockImplementationOnce(async () => { throw new Error('cancel failed'); })
      .mockImplementation(async () => undefined);
    await render(<AppBootstrapProvider><EventsScreen onNotificationsPress={jest.fn()} /></AppBootstrapProvider>);
    await openAcousticDetails();
    await waitFor(() => expect(screen.getByRole('button', { name: 'Remind me for Acoustic Evenings' }).props.accessibilityState.disabled).toBe(false));
    await pressAndWait(screen.getByRole('button', { name: 'Remind me for Acoustic Evenings' }), () => expect(screen.getByText(/tap Retry cancel to resolve it/)).toBeTruthy());
    expect(screen.getByRole('button', { name: 'Retry cancel for Acoustic Evenings' })).toBeTruthy();
    expect(notifications.scheduleNotificationAsync).toHaveBeenCalledTimes(1);
    await pressAndWait(screen.getByRole('button', { name: 'Retry cancel for Acoustic Evenings' }), () => expect(screen.getByText(/Reminder cancelled. No reminder remains scheduled/)).toBeTruthy());
    expect(notifications.scheduleNotificationAsync).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('button', { name: 'Remind me for Acoustic Evenings' })).toBeTruthy();
  });

  test('failed event unsave restores the saved event and removes metadata for its cancelled reminder', async () => {
    await AsyncStorage.clear();
    await AsyncStorage.setItem('pulsecity:app-bootstrap:v1', JSON.stringify({
      ...DEFAULT_STORED_APP_STATE,
      savedEvents: [{ id: 'acoustic', savedAt: '2026-11-27T10:00:00.000Z', cached: { name: 'Acoustic Evenings', dateTime: 'In 3 days · 8:00 PM', venue: 'Low Tide Listening Room' } }],
      eventReminders: [{ eventId: 'acoustic', notificationId: 'native-reminder-1', scheduledAt: acousticStartDate().toISOString(), cached: { name: 'Acoustic Evenings', dateTime: 'In 3 days · 8:00 PM', venue: 'Low Tide Listening Room' }, read: false }],
    }));
    expect(JSON.parse((await AsyncStorage.getItem('pulsecity:app-bootstrap:v1')) ?? 'null').savedEvents).toHaveLength(1);
    let scheduledRequests = [
      { identifier: 'native-reminder-1', content: { data: { eventId: 'acoustic' } }, trigger: { type: 'date', date: acousticStartDate() } } as unknown as Awaited<ReturnType<typeof ExpoNotifications.getAllScheduledNotificationsAsync>>[number],
    ];
    jest.mocked(ExpoNotifications.getAllScheduledNotificationsAsync).mockImplementation(async () => scheduledRequests);
    mockDiskFullStorageWrite();
    const notifications = require('expo-notifications') as { cancelScheduledNotificationAsync: jest.MockedFunction<(notificationId: string) => Promise<void>> };
    notifications.cancelScheduledNotificationAsync.mockReset().mockImplementation(async (id) => {
      scheduledRequests = scheduledRequests.filter((request) => request.identifier !== id);
    });
    await render(<AppBootstrapProvider><EventsScreen onNotificationsPress={jest.fn()} /></AppBootstrapProvider>);
    const remove = await screen.findByRole('button', { name: 'Remove Acoustic Evenings' });
    await pressAndWait(remove, () => expect(screen.getByText(/It remains saved, but its reminder was cancelled/)).toBeTruthy());
    expect(screen.getByRole('button', { name: 'Remove Acoustic Evenings' }).props.accessibilityState.selected).toBe(true);
    await openAcousticDetails();
    expect(screen.getByRole('button', { name: 'Remind me for Acoustic Evenings' })).toBeTruthy();
    const stored = JSON.parse((await AsyncStorage.getItem('pulsecity:app-bootstrap:v1')) ?? 'null') as { savedEvents: unknown[]; eventReminders: unknown[] };
    expect(stored.savedEvents).toHaveLength(1);
    expect(stored.eventReminders).toHaveLength(0);
    expect(notifications.cancelScheduledNotificationAsync).toHaveBeenCalledWith('native-reminder-1');
  });

  test('For you persistence failure is reported while the changed choice stays local for the visit', async () => {
    mockDiskFullStorageWrite();
    await render(<AppBootstrapProvider><NotificationsScreen /></AppBootstrapProvider>);
    await pressAndWait(screen.getByTestId('notifications-tab-for-you'), () => expect(screen.getByText('Suggestions are off')).toBeTruthy());
    await pressAndWait(screen.getByTestId('for-you-category-Music'), () => expect(screen.getByText(/Could not confirm this preference was saved on this device/)).toBeTruthy());
    expect(screen.getByRole('switch').props.accessibilityState.disabled).toBe(false);
  });

  test('profile offers demo-only sign in and saved items remain represented', async () => {
    await render(<AppBootstrapProvider><ProfileScreen onSignIn={jest.fn()} onSavedPress={jest.fn()} onNotificationsPress={jest.fn()} /></AppBootstrapProvider>);
    expect(await screen.findByText('Browsing as a guest')).toBeTruthy();
    expect(screen.getByText('Everything works without an account. Sign in to post reviews and photos, and to keep saves across devices.')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Sign in' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Create account' })).toBeTruthy();
    expect(screen.getByText('Saved places')).toBeTruthy();
    expect(screen.getByText('Saved events')).toBeTruthy();
    expect(screen.getByText('Reviews · 0 photos')).toBeTruthy();
    expect(screen.getByText('YOUR STUFF')).toBeTruthy();
    expect(screen.getByText('Saved places & events')).toBeTruthy();
    expect(screen.getByText('My reviews & photos')).toBeTruthy();
    expect(screen.getByText('Demo data')).toBeTruthy();
  });

  test('demo sign-in has no credential fields and continues as demo user', async () => {
    await render(<AppBootstrapProvider><DemoSignInScreen /></AppBootstrapProvider>);
    expect(screen.queryAllByPlaceholderText(/email|password/i)).toHaveLength(0);
    await waitFor(() => expect(screen.getByRole('button', { name: 'Continue as demo user' }).props.accessibilityState.disabled).toBe(false));
    await pressAndWait(screen.getByRole('button', { name: 'Continue as demo user' }), () => expect(require('expo-router').router.replace).toHaveBeenCalledWith('/(tabs)/profile'));
  });

  test('demo sign-in stays put and reports when local persistence fails', async () => {
    jest.clearAllMocks();
    mockDiskFullStorageWrite();
    await render(<AppBootstrapProvider><DemoSignInScreen /></AppBootstrapProvider>);
    await waitFor(() => expect(screen.getByRole('button', { name: 'Continue as demo user' }).props.accessibilityState.disabled).toBe(false));
    await pressAndWait(screen.getByRole('button', { name: 'Continue as demo user' }), () => expect(screen.getByText(/could not be saved on this device/)).toBeTruthy());
    expect(require('expo-router').router.replace).not.toHaveBeenCalledWith('/(tabs)/profile');
  });





  test('TC-16 recovery runs after hydration and foreground return, not on unrelated state updates', async () => {
    await AsyncStorage.setItem('pulsecity:app-bootstrap:v1', JSON.stringify({ ...DEFAULT_STORED_APP_STATE }));
    await render(<AppBootstrapProvider><EventsScreen onNotificationsPress={jest.fn()} /></AppBootstrapProvider>);
    await settleReminderRecovery();
    expect(ExpoNotifications.getAllScheduledNotificationsAsync).toHaveBeenCalledTimes(1);
    await pressAndWait(await screen.findByRole('button', { name: 'Save Acoustic Evenings' }), () => expect(screen.getByRole('button', { name: 'Remove Acoustic Evenings' })).toBeTruthy());
    expect(ExpoNotifications.getAllScheduledNotificationsAsync).toHaveBeenCalledTimes(1);
    await act(async () => {
      appStateListener?.('background');
      appStateListener?.('active');
      await drainReminderQueue();
      await Promise.resolve();
      await Promise.resolve();
    });
    expect(ExpoNotifications.getAllScheduledNotificationsAsync).toHaveBeenCalledTimes(2);
    await act(async () => {
      appStateListener?.('active');
      await drainReminderQueue();
      await Promise.resolve();
      await Promise.resolve();
    });
    expect(ExpoNotifications.getAllScheduledNotificationsAsync).toHaveBeenCalledTimes(3);
  });


  test('TC-18 the shared queue reads current state after waiting and locks an event synchronously', async () => {
    let releaseFirst!: () => void;
    const gate = new Promise<void>((resolve) => { releaseFirst = resolve; });
    let latestSaved = 'before';
    const order: string[] = [];
    const first = enqueueReminderWork(null, async () => {
      order.push('recovery-start');
      await gate;
      order.push('recovery-end');
    });
    const perEvent = enqueueReminderWork('acoustic', async () => {
      order.push(`schedule-${latestSaved}`);
      return latestSaved;
    });
    const duplicate = enqueueReminderWork('acoustic', async () => { order.push('duplicate'); });
    latestSaved = 'after';
    expect(await duplicate).toBeUndefined();
    expect(order).toEqual(['recovery-start']);
    releaseFirst();
    await Promise.all([first, perEvent, drainReminderQueue()]);
    expect(order).toEqual(['recovery-start', 'recovery-end', 'schedule-after']);
  });

  test('TC-19 recovery always finishes after a thrown pass and the newest foreground pass wins', async () => {
    let rejectOld!: (error: Error) => void;
    let resolveNew!: (value: Awaited<ReturnType<typeof ExpoNotifications.getAllScheduledNotificationsAsync>>) => void;
    jest.mocked(ExpoNotifications.getAllScheduledNotificationsAsync)
      .mockImplementationOnce(() => new Promise((_, reject) => { rejectOld = reject; }))
      .mockImplementationOnce(() => new Promise((resolve) => { resolveNew = resolve; }));
    await AsyncStorage.setItem('pulsecity:app-bootstrap:v1', JSON.stringify({ ...DEFAULT_STORED_APP_STATE }));
    await render(<AppBootstrapProvider><EventsScreen onNotificationsPress={jest.fn()} /></AppBootstrapProvider>);
    await waitFor(() => expect(rejectOld).toBeDefined(), { timeout: 3000 });
    await act(async () => {
      appStateListener?.('background');
      appStateListener?.('active');
      rejectOld(new Error('old recovery failed'));
      await waitFor(() => expect(resolveNew).toBeDefined());
      resolveNew([]);
      await drainReminderQueue();
    });
    await waitFor(() => expect(screen.queryByText('Could not check existing local reminders. Reopen Events to retry; new reminders are paused until then.')).toBeNull());
    expect(screen.queryByRole('button', { name: 'Reminder check unavailable for Acoustic Evenings' })).toBeNull();
  });



});
