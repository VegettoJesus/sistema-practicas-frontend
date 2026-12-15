import {
  DAYS_OF_WEEK, EXCEPTION_TYPES, ExceptionType
} from '../data-access/schedule.model';

export function dayLabel(day: number): string {
  return DAYS_OF_WEEK.find(d => d.value === day)?.label ?? `Día ${day}`;
}

export function exceptionTypeLabel(type: string): string {
  return EXCEPTION_TYPES.find(t => t.value === type)?.label ?? type;
}

export function exceptionTypeColor(type: string): string {
  return EXCEPTION_TYPES.find(t => t.value === type)?.color ?? 'gray';
}

export function typeNeedsHours(type: ExceptionType): boolean {
  return type === 'CAMBIO_HORARIO' || type === 'HORARIO_ESPECIAL';
}

export function toInputTime(time?: string): string {
  return time ? time.substring(0, 5) : '';
}

export function toApiTime(time: string): string {
  if (!time) return '';
  return time.length === 5 ? `${time}:00` : time;
}

export function formatDate(date?: string): string {
  if (!date) return '—';
  const [y, m, d] = date.split('-');
  return `${d}/${m}/${y}`;
}