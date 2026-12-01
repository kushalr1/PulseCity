import type { HomeEvent } from '@/features/home/domain/home-events';
import type { SavedEventSnapshot } from '@/features/storage/storage-schema';

export type EventPeriod = 'upcoming' | 'past';
export type EventDateFilter = 'today' | 'this-week' | 'this-weekend' | 'free' | 'under-500';
export type EventSelection = { period?: EventPeriod; category?: string; date?: EventDateFilter };

export function getEventStartDate(event: HomeEvent, now = new Date()): Date | null {
  const match = event.time.trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  if (!match) return null;
  const hour12 = Number(match[1]);
  const minute = Number(match[2]);
  if (hour12 < 1 || hour12 > 12 || minute < 0 || minute > 59) return null;
  const result = new Date(now.getFullYear(), now.getMonth(), now.getDate() + event.daysFromNow);
  let hour = hour12 % 12;
  if (match[3]!.toUpperCase() === 'PM') hour += 12;
  result.setHours(hour, minute, 0, 0);
  return Number.isNaN(result.getTime()) ? null : result;
}

export function isEventUpcoming(event: HomeEvent, now = new Date()) {
  const start = getEventStartDate(event, now);
  return start !== null && start.getTime() > now.getTime();
}

export function selectEvents(events: HomeEvent[], filters: EventSelection = {}, now = new Date()) {
  return events
    .filter((event) => {
      const start = getEventStartDate(event, now);
      if (!start) return false;
      const upcoming = start.getTime() > now.getTime();
      const includeUpcoming = (filters.period ?? 'upcoming') === 'upcoming';
      if (includeUpcoming !== upcoming) return false;
      if (filters.category && filters.category !== 'All' && event.category !== filters.category) return false;
      if (filters.date === 'today' && (start.getFullYear() !== now.getFullYear() || start.getMonth() !== now.getMonth() || start.getDate() !== now.getDate())) return false;
      if (filters.date === 'this-weekend' && start.getDay() !== 0 && start.getDay() !== 6) return false;
      if (filters.date === 'free' && event.isFree !== true && event.price !== 0) return false;
      if (filters.date === 'under-500' && !(event.price !== undefined && event.price < 500) && event.priceLabel !== 'Under ₹500') return false;
      if (filters.date === 'this-week') {
        const weekEnd = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 7);
        if (start.getTime() < now.getTime() || start.getTime() >= weekEnd.getTime()) return false;
      }
      return true;
    })
    .sort((left, right) => (getEventStartDate(left, now)?.getTime() ?? Infinity) - (getEventStartDate(right, now)?.getTime() ?? Infinity));
}

export function getEventCategories(events: HomeEvent[]) {
  return [...new Set(events.map(({ category }) => category))].sort((a, b) => a.localeCompare(b));
}

export function isReminderEligible(event: HomeEvent, savedIds: string[], now = new Date()) {
  return savedIds.includes(event.id) && isEventUpcoming(event, now);
}

export function resolveSavedEvent(saved: SavedEventSnapshot, currentEventId: string | undefined) {
  return currentEventId
    ? { status: 'available' as const, saved }
    : { status: 'no-longer-available' as const, saved };
}

export function formatEventDateTime(event: HomeEvent) {
  const dateLabel = event.daysFromNow === 0 ? 'Today' : event.daysFromNow === 1 ? 'Tomorrow' : event.daysFromNow < 0 ? `${Math.abs(event.daysFromNow)} days ago` : `In ${event.daysFromNow} days`;
  return `${dateLabel} · ${event.time}`;
}
