import { CALENDAR_DAY_TYPES } from '../data-access/calendar.model';

export function calendarTypeLabel(t?: string | null): string {
  return CALENDAR_DAY_TYPES.find(x => x.value === t)?.label ?? t ?? '—';
}

export function calendarTypeColor(t?: string | null): string {
  return CALENDAR_DAY_TYPES.find(x => x.value === t)?.color ?? 'gray';
}