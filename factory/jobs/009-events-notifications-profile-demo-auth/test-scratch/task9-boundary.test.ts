import { describe, expect, test } from '@jest/globals';
import { getEventStartDate, isReminderEligible, selectEvents } from '@/features/events/application/event-selection';
import type { HomeEvent } from '@/features/home/domain/home-events';

const event: HomeEvent = {
  id: 'boundary', title: 'Boundary Event', category: 'Music', venue: 'Room',
  daysFromNow: 0, time: '3:00 PM', description: '', illustration: 'music',
};

describe('Task 9 ad-hoc pure logic checks', () => {
  const now = new Date(2026, 10, 27, 15, 0);

  test('TC-16: event immediately before, at, and after now classifies consistently', () => {
    expect(selectEvents([{ ...event, time: '2:59 PM' }], { period: 'upcoming' }, now)).toEqual([]);
    expect(selectEvents([event], { period: 'upcoming' }, now)).toEqual([]);
    expect(selectEvents([{ ...event, time: '3:01 PM' }], { period: 'upcoming' }, now)).toHaveLength(1);
  });

  test('TC-17: malformed dates and unknown categories do not create replacement results', () => {
    expect(getEventStartDate({ ...event, time: 'not a time' }, now)).toBeNull();
    expect(selectEvents([event], { category: 'unknown' }, now)).toEqual([]);
  });

  test('TC-12: only saved future event can receive reminder', () => {
    expect(isReminderEligible({ ...event, time: '3:01 PM' }, ['boundary'], now)).toBe(true);
    expect(isReminderEligible({ ...event, time: '2:59 PM' }, ['boundary'], now)).toBe(false);
    expect(isReminderEligible({ ...event, time: '3:01 PM' }, [], now)).toBe(false);
  });
});
