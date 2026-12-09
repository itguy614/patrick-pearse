import ICAL from 'ical.js';

export type CalendarEvent = {
  uid: string;
  title: string;
  description: string;
  location: string;
  start: string;
  end: string;
  allDay: boolean;
};

const MS_PER_DAY = 86_400_000;

function toIso(time: ICAL.Time): string {
  return time.toJSDate().toISOString();
}

/**
 * Recurring events are stored as a rule plus a set of overrides, so each
 * occurrence has to be materialised against the window we actually render.
 */
function expand(component: ICAL.Component, rangeStart: Date, rangeEnd: Date): CalendarEvent[] {
  const occurrences: CalendarEvent[] = [];

  for (const vevent of component.getAllSubcomponents('vevent')) {
    const event = new ICAL.Event(vevent);
    if (event.isRecurrenceException()) continue;

    const base = {
      uid: event.uid,
      title: event.summary ?? '',
      description: event.description ?? '',
      location: event.location ?? '',
      allDay: event.startDate.isDate,
    };

    if (!event.isRecurring()) {
      if (event.endDate.toJSDate() < rangeStart || event.startDate.toJSDate() > rangeEnd) continue;
      occurrences.push({
        ...base,
        start: toIso(event.startDate),
        end: toIso(event.endDate),
      });
      continue;
    }

    const durationMs = event.endDate.toJSDate().getTime() - event.startDate.toJSDate().getTime();
    const iterator = event.iterator();

    let next: ICAL.Time | null;
    while ((next = iterator.next())) {
      const startDate = next.toJSDate();
      if (startDate > rangeEnd) break;
      if (new Date(startDate.getTime() + durationMs) < rangeStart) continue;

      const detail = event.getOccurrenceDetails(next);
      occurrences.push({
        uid: `${event.uid}-${startDate.toISOString()}`,
        title: detail.item.summary ?? base.title,
        description: detail.item.description ?? base.description,
        location: detail.item.location ?? base.location,
        allDay: base.allDay,
        start: toIso(detail.startDate),
        end: toIso(detail.endDate),
      });
    }
  }

  return occurrences.sort((a, b) => a.start.localeCompare(b.start));
}

export function parseCalendar(ics: string, now = new Date()): CalendarEvent[] {
  const rangeStart = new Date(now.getTime() - 31 * MS_PER_DAY);
  const rangeEnd = new Date(now.getTime() + 400 * MS_PER_DAY);
  const component = new ICAL.Component(ICAL.parse(ics));
  return expand(component, rangeStart, rangeEnd);
}
