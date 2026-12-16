/**
 * Shared calendar helpers.
 *
 * Both the events calendar and the standing head in the site header need to
 * know which calendar day an event falls on and which event is next. The day
 * logic is timezone-sensitive and has been the source of two separate
 * off-by-one-day bugs, so it lives here once rather than in each caller.
 */

export type CalendarEvent = {
  uid: string;
  title: string;
  description: string;
  location: string;
  start: string;
  end: string;
  allDay: boolean;
};

/** The hall's timezone. Clock times are always shown in it. */
export const TZ = 'America/New_York';

const dayKeyFmt = new Intl.DateTimeFormat('en-CA', {
  timeZone: TZ,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

/** YYYY-MM-DD for an instant, in the hall's timezone. */
export const dayKey = (d: Date) => dayKeyFmt.format(d);

/** Read a day key back as an instant at UTC midnight, for day-level formatting. */
export const keyAsDate = (key: string) => new Date(`${key}T00:00:00Z`);

/**
 * All-day events carry a plain YYYY-MM-DD, because they are calendar dates
 * rather than instants; timed events carry an ISO timestamp.
 */
export const eventDayKey = (event: CalendarEvent) =>
  event.allDay ? event.start.slice(0, 10) : dayKey(new Date(event.start));

export const eventEndKey = (event: CalendarEvent) =>
  event.allDay ? event.end.slice(0, 10) : dayKey(new Date(event.end));

/** The first event that has not yet finished. */
export function nextUpcoming(events: CalendarEvent[]): CalendarEvent | null {
  const today = dayKey(new Date());
  return events.find((e) => eventEndKey(e) >= today) ?? null;
}

/** Where the browser fetches events from, honouring the deploy base path. */
export function eventsUrl(base: string) {
  return `${base.replace(/\/$/, '')}/api/events.json`;
}
