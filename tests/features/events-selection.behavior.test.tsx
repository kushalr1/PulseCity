import { describe, expect, test } from '@jest/globals';
import { getEventCategories, getEventStartDate, isReminderEligible, selectEvents } from '@/features/events/application/event-selection';
import type { HomeEvent } from '@/features/home/domain/home-events';
import { homeEvents } from '@/features/home/domain/home-events';

const events: HomeEvent[] = [
  { id: 'later', title: 'Later Music', category: 'Music', venue: 'Room A', daysFromNow: 1, time: '8:00 PM', description: '', illustration: 'music' },
  { id: 'soon', title: 'Today Workshop', category: 'Workshop', venue: 'Room B', daysFromNow: 0, time: '7:00 PM', description: '', illustration: 'workshop' },
  { id: 'past', title: 'Past Comedy', category: 'Comedy', venue: 'Room C', daysFromNow: -1, time: '8:30 PM', description: '', illustration: 'comedy' },
];

describe('event selection', () => {
  const now = new Date(2026, 10, 27, 15, 0);

  test('classifies event date and time using local time', () => {
    expect(getEventStartDate(events[1]!, now)).toEqual(new Date(2026, 10, 27, 19, 0));
    expect(getEventStartDate({ ...events[1]!, time: 'bad' }, now)).toBeNull();
  });

  test('selects upcoming and past events without mixing them', () => {
    expect(selectEvents(events, { period: 'upcoming' }, now).map((event) => event.id)).toEqual(['soon', 'later']);
    expect(selectEvents(events, { period: 'past' }, now).map((event) => event.id)).toEqual(['past']);
  });

  test('filters by category and date and returns honest empty list', () => {
    expect(selectEvents(events, { period: 'upcoming', category: 'Music', date: 'today' }, now)).toEqual([]);
    expect(selectEvents(events, { period: 'upcoming', category: 'Workshop' }, now).map((event) => event.id)).toEqual(['soon']);
  });

  test('excludes events exactly at or before now from upcoming', () => {
    const boundary = { ...events[1]!, time: '3:00 PM' };
    expect(getEventStartDate(boundary, now)?.getTime()).toBe(now.getTime());
    expect(selectEvents([boundary], { period: 'upcoming' }, now)).toEqual([]);
    expect(selectEvents([boundary], { period: 'past' }, now)).toEqual([boundary]);
  });

  test('reminders require saved, valid, upcoming event', () => {
    expect(isReminderEligible(events[0]!, ['later'], now)).toBe(true);
    expect(isReminderEligible(events[0]!, [], now)).toBe(false);
    expect(isReminderEligible(events[2]!, ['past'], now)).toBe(false);
  });

  test('categories are unique and sorted', () => {
    expect(getEventCategories(events)).toEqual(['Comedy', 'Music', 'Workshop']);
  });

  test('Free returns the three approved demo events and Under ₹500 accepts the supplied price label', () => {
    const now = new Date(2026, 10, 30, 12, 0);
    expect(selectEvents(homeEvents, { date: 'free' }, now).map((event) => event.title)).toEqual([
      'Sunday Morning Run Club',
      'Winter Birdwatching Morning',
      'Heritage Sketch Walk',
    ]);
    expect(selectEvents(homeEvents, { date: 'under-500' }, now).map((event) => event.id)).toContain('acoustic');
  });
});
