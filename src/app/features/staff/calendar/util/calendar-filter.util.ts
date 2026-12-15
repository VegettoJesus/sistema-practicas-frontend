import { CalendarEntry } from '../data-access/calendar.model';

export function filterCalendarEntries(
  list: CalendarEntry[],
  term: string,
  dayType: string,
  month: string
): CalendarEntry[] {
  const t = term.toLowerCase().trim();
  return list.filter(e => {
    const matchesTerm =
      !t ||
      (e.name ?? '').toLowerCase().includes(t) ||
      (e.holidayName ?? '').toLowerCase().includes(t);

    const matchesType = dayType === 'ALL' || e.dayType === dayType;
    const matchesMonth = month === 'ALL' || e.date.startsWith(month);

    return matchesTerm && matchesType && matchesMonth;
  });
}