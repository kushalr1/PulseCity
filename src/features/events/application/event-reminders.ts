import * as Notifications from 'expo-notifications';
import type { HomeEvent } from '@/features/home/domain/home-events';
import { homeEvents } from '@/features/home/domain/home-events';
import type { AppBootstrapState } from '@/providers/app-bootstrap';
import type { EventReminderSnapshot } from '@/features/storage/storage-schema';
import { formatEventDateTime, getEventStartDate, isReminderEligible } from './event-selection';

export type ReminderResult =
  | { status: 'scheduled'; notificationId: string; scheduledAt: string }
  | { status: 'permission-denied' | 'unavailable' | 'ineligible' | 'failed' };

export type ReminderAdapter = {
  getPermission: () => Promise<'granted' | 'denied' | 'undetermined' | 'unavailable'>;
  requestPermission: () => Promise<boolean>;
  schedule: (event: HomeEvent, date: Date) => Promise<string>;
  cancel: (notificationId: string) => Promise<void>;
};

export type ScheduledEventReminder = { eventId: string; notificationId: string; scheduledAt: string };

let reminderQueue: Promise<void> = Promise.resolve();
const lockedEventIds = new Set<string>();

export type ReminderRecoveryResult = {
  passId: number;
  finished: true;
  status: 'success' | 'partial' | 'failed';
  activeEventIds: string[];
  unresolvedIds: Record<string, string[]>;
  message?: string;
};

/** Serialize every OS reminder mutation/recovery; event locks are acquired synchronously. */
export function enqueueReminderWork<T>(eventId: string | null, work: () => Promise<T>): Promise<T | undefined> {
  if (eventId && lockedEventIds.has(eventId)) return Promise.resolve(undefined);
  if (eventId) lockedEventIds.add(eventId);
  const result = reminderQueue.then(work);
  reminderQueue = result.then(() => undefined, () => undefined);
  return result.finally(() => { if (eventId) lockedEventIds.delete(eventId); });
}

export function drainReminderQueue() { return reminderQueue; }

export function resetReminderQueueForTests() {
  reminderQueue = Promise.resolve();
  lockedEventIds.clear();
}

export function recoverScheduledReminders(
  passId: number,
  getState: () => AppBootstrapState | null,
  updateState: (patch: Partial<AppBootstrapState>) => Promise<boolean>,
): Promise<ReminderRecoveryResult | undefined> {
  return enqueueReminderWork(null, async () => {
    const unresolvedIds: Record<string, string[]> = {};
    const activeEventIds: string[] = [];
    let status: ReminderRecoveryResult['status'] = 'success';
    let message: string | undefined;
    try {
      const scheduled = await getScheduledEventReminders();
      const latest = getState();
      if (!latest) return { passId, finished: true, status: 'failed', activeEventIds, unresolvedIds, message: 'Saved state is not ready.' };
      const groups = new Map<string, ScheduledEventReminder[]>();
      for (const item of scheduled) groups.set(item.eventId, [...(groups.get(item.eventId) ?? []), item]);
      const nextRecords: EventReminderSnapshot[] = [];
      const allEventIds = new Set([...groups.keys(), ...latest.eventReminders.map(({ eventId }) => eventId)]);
      for (const eventId of allEventIds) {
        const native = groups.get(eventId) ?? [];
        const event = homeEvents.find((item) => item.id === eventId);
        const saved = latest.savedEventIds.includes(eventId);
        const upcoming = Boolean(event && isReminderEligible(event, latest.savedEventIds));
        if (saved && upcoming && native.length > 0 && event) {
          const [canonical, ...extras] = native;
          activeEventIds.push(eventId);
          const cached = latest.eventReminders.find((item) => item.eventId === eventId);
          nextRecords.push(cached?.notificationId === canonical!.notificationId ? cached : makeReminderRecord(event, canonical!.notificationId, canonical!.scheduledAt));
          for (const extra of extras) {
            if (!await cancelEventReminder(extra.notificationId)) {
              unresolvedIds[eventId] = [...(unresolvedIds[eventId] ?? []), extra.notificationId];
              status = 'partial';
            }
          }
        } else {
          for (const item of native) {
            if (!await cancelEventReminder(item.notificationId)) {
              unresolvedIds[eventId] = [...(unresolvedIds[eventId] ?? []), item.notificationId];
              status = 'partial';
              if (saved && event) activeEventIds.push(eventId);
            }
          }
        }
      }
      // Merge only reminder metadata against the newest state after native work.
      const newest = getState();
      if (newest) {
        const byEvent = new Map(nextRecords.map((record) => [record.eventId, record]));
        for (const [eventId, ids] of Object.entries(unresolvedIds)) {
          const old = newest.eventReminders.find((record) => record.eventId === eventId);
          const native = groups.get(eventId) ?? [];
          const retained = native.find(({ notificationId }) => ids.includes(notificationId));
          if (old && retained) byEvent.set(eventId, old.notificationId === retained.notificationId ? old : makeReminderRecord(homeEvents.find(({ id }) => id === eventId)!, retained.notificationId, retained.scheduledAt));
        }
        const reconciled = [...byEvent.values()];
        if (JSON.stringify(newest.eventReminders) !== JSON.stringify(reconciled) && !await updateState({ eventReminders: reconciled })) {
          status = 'partial';
          message = 'Native reminders were checked, but local reminder details could not be saved.';
        }
      }
    } catch {
      status = 'failed';
      message = 'Could not check existing local reminders.';
    }
    return { passId, finished: true, status, activeEventIds, unresolvedIds, message };
  });
}

const nativeAdapter: ReminderAdapter = {
  getPermission: async () => {
    try {
      const result = await Notifications.getPermissionsAsync();
      if (result.granted) return 'granted';
      return result.canAskAgain ? 'undetermined' : 'denied';
    } catch {
      return 'unavailable';
    }
  },
  requestPermission: async () => {
    const result = await Notifications.requestPermissionsAsync();
    return result.granted;
  },
  schedule: async (event, date) => Notifications.scheduleNotificationAsync({
    content: { title: event.title, body: `Your saved event starts now · ${event.venue}`, data: { eventId: event.id } },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date },
  }),
  cancel: async (notificationId) => Notifications.cancelScheduledNotificationAsync(notificationId),
};

export async function scheduleEventReminder(
  event: HomeEvent,
  savedEventIds: string[],
  now = new Date(),
  adapter: ReminderAdapter = nativeAdapter,
): Promise<ReminderResult> {
  if (!isReminderEligible(event, savedEventIds, now)) return { status: 'ineligible' };
  const start = getEventStartDate(event, now);
  if (!start) return { status: 'failed' };
  try {
    const permission = await adapter.getPermission();
    if (permission === 'unavailable') return { status: 'unavailable' };
    if (permission === 'denied') return { status: 'permission-denied' };
    if (permission !== 'granted' && !(await adapter.requestPermission())) return { status: 'permission-denied' };
    const notificationId = await adapter.schedule(event, start);
    return { status: 'scheduled', notificationId, scheduledAt: start.toISOString() };
  } catch {
    return { status: 'failed' };
  }
}

export async function cancelEventReminder(notificationId: string, adapter: ReminderAdapter = nativeAdapter) {
  try {
    await adapter.cancel(notificationId);
    return true;
  } catch {
    return false;
  }
}

/** Recover local reminders whose ID write was interrupted, using the stable eventId in notification data. */
export async function getScheduledEventReminders(): Promise<ScheduledEventReminder[]> {
  const scheduled = await Notifications.getAllScheduledNotificationsAsync();
  return scheduled.flatMap((item) => {
    const eventId = item.content.data?.eventId;
    if (typeof eventId !== 'string') return [];
    const trigger = item.trigger as { date?: unknown } | null;
    const date = trigger?.date;
    const scheduledAt = date instanceof Date
      ? date.toISOString()
      : typeof date === 'number' && Number.isFinite(date)
        ? new Date(date).toISOString()
        : new Date().toISOString();
    return [{ eventId, notificationId: item.identifier, scheduledAt }];
  });
}

export function makeReminderRecord(event: HomeEvent, notificationId: string, scheduledAt: string) {
  return { eventId: event.id, notificationId, scheduledAt, cached: { name: event.title, dateTime: formatEventDateTime(event), venue: event.venue }, read: false };
}
