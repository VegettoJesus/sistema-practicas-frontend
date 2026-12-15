import { Period } from '../data-access/period.model';

export function isCurrentPeriod(p: Period): boolean {
  if (!p.active) return false;
  const today = new Date().toISOString().split('T')[0];
  return p.startDate <= today && today <= p.endDate;
}

export function formatPeriodDate(date?: string): string {
  if (!date) return '—';
  const [y, m, d] = date.split('-');
  return `${d}/${m}/${y}`;
}