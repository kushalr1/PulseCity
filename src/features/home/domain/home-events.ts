export type HomeEvent = {
  id: string;
  title: string;
  category: string;
  venue: string;
  daysFromNow: number;
  time: string;
  description?: string;
  illustration: 'music' | 'workshop' | 'comedy' | 'sports' | 'community' | 'culture';
  venuePlaceId?: string;
  price?: number;
  isFree?: boolean;
  priceLabel?: string;
  displayDateLabel?: string;
};

export const homeEvents: HomeEvent[] = [
  { id: 'acoustic', title: 'Acoustic Evenings', category: 'Music', venue: 'Low Tide Listening Room', venuePlaceId: 'low-tide', daysFromNow: 3, time: '8:00 PM', description: 'Two short acoustic sets and a vinyl hour in between.', illustration: 'music', priceLabel: 'Under ₹500', displayDateLabel: 'Mon, 30 Nov' },
  { id: 'run-club', title: 'Sunday Morning Run Club', category: 'Sports', venue: 'Leisure Valley Park', daysFromNow: 1, time: '6:30 AM', illustration: 'sports', price: 0, isFree: true, priceLabel: 'Free', displayDateLabel: 'Tue, 1 Dec' },
  { id: 'birds', title: 'Winter Birdwatching Morning', category: 'Community', venue: 'Sultanpur National Park', daysFromNow: 1, time: '7:00 AM', illustration: 'community', price: 0, isFree: true, priceLabel: 'Free', displayDateLabel: 'Tue, 1 Dec' },
  { id: 'sketch', title: 'Heritage Sketch Walk', category: 'Culture', venue: 'Sadar Bazaar', daysFromNow: 7, time: '8:00 AM', illustration: 'culture', price: 0, isFree: true, priceLabel: 'Free', displayDateLabel: 'Mon, 7 Dec' },
  { id: 'clay-night', title: 'Clay & Chai: Beginner Wheel Night', category: 'Workshop', venue: 'Clay & Chai Studio', daysFromNow: 0, time: '7:00 PM', description: 'A first-timer session on the pottery wheel.', illustration: 'workshop' },
  { id: 'open-mic', title: 'Open Mic Comedy Night', category: 'Comedy', venue: 'Pinwheel Game Café', daysFromNow: 1, time: '8:30 PM', description: 'Five-minute sets from new comics between board-game tables.', illustration: 'comedy' },
];

export function getUpcomingHomeEvents(events: HomeEvent[], limit = 3, now = new Date()) {
  return events
    .filter((event) => (getHomeEventStartDate(event, now)?.getTime() ?? Number.NEGATIVE_INFINITY) > now.getTime())
    .sort((left, right) => (getHomeEventStartDate(left, now)?.getTime() ?? Infinity) - (getHomeEventStartDate(right, now)?.getTime() ?? Infinity))
    .slice(0, limit);
}

export function getHomeEventStartDate(event: HomeEvent, now = new Date()) {
  const match = event.time.trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  if (!match) return null;
  const hour12 = Number(match[1]);
  const minute = Number(match[2]);
  if (hour12 < 1 || hour12 > 12 || minute > 59) return null;
  const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() + event.daysFromNow);
  let hour = hour12 % 12;
  if (match[3]!.toUpperCase() === 'PM') hour += 12;
  date.setHours(hour, minute, 0, 0);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function eventDateLabel(daysFromNow: number) {
  if (daysFromNow === 0) return 'Today';
  if (daysFromNow === 1) return 'Tomorrow';
  return `In ${daysFromNow} days`;
}
