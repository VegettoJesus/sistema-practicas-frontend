import { toLocalDateStr } from './date.util';

export interface WeekRange {
  label: string;
  start: string;
  end: string;
}

export function isoWeekNumber(date: Date): number {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  d.setUTCDate(d.getUTCDate() + 4 - (d.getUTCDay() || 7));
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  return Math.ceil((((d.getTime() - yearStart.getTime()) / 86400000) + 1) / 7);
}

export function buildLastWeeks(count: number): WeekRange[] {
  const weeks: WeekRange[] = [];
  const now = new Date();
  const mondayOffset = (now.getDay() + 6) % 7;
  const currentMonday = new Date(now);
  currentMonday.setDate(now.getDate() - mondayOffset);
  currentMonday.setHours(0, 0, 0, 0);

  for (let i = count - 1; i >= 0; i--) {
    const start = new Date(currentMonday);
    start.setDate(currentMonday.getDate() - i * 7);
    const end = new Date(start);
    end.setDate(start.getDate() + 6);
    weeks.push({
      label: `S${isoWeekNumber(start)}`,
      start: toLocalDateStr(start),
      end: toLocalDateStr(end)
    });
  }
  return weeks;
}