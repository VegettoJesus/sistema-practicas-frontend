import { AttendanceStatus } from '../data-access/attendance.model';

export type StatusAccent = 'success' | 'warning' | 'danger' | 'info' | 'inactive';

export function attendanceStatusAccent(status?: AttendanceStatus): StatusAccent {
  switch (status) {
    case 'PRESENTE':    return 'success';
    case 'TARDE':       return 'warning';
    case 'FALTA':       return 'danger';
    case 'JUSTIFICADO': return 'info';
    default:            return 'inactive';
  }
}

export function formatDate(date: string): string {
  if (!date) return '—';
  const [y, m, d] = date.split('-');
  return `${d}/${m}/${y}`;
}

export function formatTime(t?: string): string {
  return t ? t.substring(0, 5) : '—';
}

export function formatMinutes(min?: number): string {
  if (!min) return '0h';
  const h = Math.floor(min / 60);
  const m = min % 60;
  return `${h}h ${m}m`;
}