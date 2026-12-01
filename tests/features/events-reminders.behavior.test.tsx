import { describe, expect, jest, test } from '@jest/globals';
import { scheduleEventReminder, type ReminderAdapter } from '@/features/events/application/event-reminders';
import type { HomeEvent } from '@/features/home/domain/home-events';

const event: HomeEvent = { id: 'soon', title: 'Workshop', category: 'Workshop', venue: 'Studio', daysFromNow: 1, time: '7:00 PM', description: '', illustration: 'workshop' };
const adapter = (overrides: Partial<ReminderAdapter> = {}): ReminderAdapter => ({
  getPermission: jest.fn(async () => 'undetermined' as const),
  requestPermission: jest.fn(async () => true),
  schedule: jest.fn(async () => 'notification-1'),
  cancel: jest.fn(async () => undefined),
  ...overrides,
});

describe('local event reminder workflow', () => {
  const now = new Date(2026, 10, 27, 15, 0);

  test('requires saved event and requests permission only when explicit scheduling runs', async () => {
    const native = adapter();
    expect(await scheduleEventReminder(event, [], now, native)).toEqual({ status: 'ineligible' });
    expect(native.requestPermission).not.toHaveBeenCalled();
    expect(await scheduleEventReminder(event, ['soon'], now, native)).toMatchObject({ status: 'scheduled', notificationId: 'notification-1' });
    expect(native.requestPermission).toHaveBeenCalledTimes(1);
    expect(native.schedule).toHaveBeenCalledWith(event, new Date(2026, 10, 28, 19, 0));
  });

  test('does not prompt again when permission already granted', async () => {
    const native = adapter({ getPermission: jest.fn(async () => 'granted' as const) });
    expect((await scheduleEventReminder(event, ['soon'], now, native)).status).toBe('scheduled');
    expect(native.requestPermission).not.toHaveBeenCalled();
  });

  test('denial or platform unavailability leaves reminder unscheduled', async () => {
    const denied = adapter({ requestPermission: jest.fn(async () => false) });
    expect(await scheduleEventReminder(event, ['soon'], now, denied)).toEqual({ status: 'permission-denied' });
    expect(denied.schedule).not.toHaveBeenCalled();
    const unavailable = adapter({ getPermission: jest.fn(async () => 'unavailable' as const) });
    expect(await scheduleEventReminder(event, ['soon'], now, unavailable)).toEqual({ status: 'unavailable' });
    expect(unavailable.requestPermission).not.toHaveBeenCalled();
  });

  test('reports scheduler failure without changing saved-event eligibility', async () => {
    const native = adapter({ schedule: jest.fn(async () => { throw new Error('native failure'); }) });
    expect(await scheduleEventReminder(event, ['soon'], now, native)).toEqual({ status: 'failed' });
  });
});
