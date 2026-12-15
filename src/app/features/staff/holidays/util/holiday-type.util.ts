import { Holiday, HOLIDAY_TYPES } from '../data-access/holiday.model';

export function holidayTypeLabel(t?: string | null): string {
  return HOLIDAY_TYPES.find(x => x.value === t)?.label ?? t ?? '—';
}

export function holidayTypeColor(t?: string | null): string {
  return HOLIDAY_TYPES.find(x => x.value === t)?.color ?? 'gray';
}

export function formatHolidayDate(h: Holiday): string {
  if (h.recurring) {
    return `${String(h.day).padStart(2, '0')}/${String(h.month).padStart(2, '0')} · cada año`;
  }
  if (!h.date) return '—';
  const [y, m, d] = h.date.split('-');
  return `${d}/${m}/${y}`;
}

export function formatHolidayTime(t?: string): string {
  return t ? t.substring(0, 5) : '—';
}