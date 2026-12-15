import { toLocalDateStr } from './date.util';

export interface HolidayLike {
  id: string;
  fecha?: string | null;
  mes?: number;
  dia?: number;
  nombre: string;
  tipo?: string;
  recurrente?: boolean;
  activo?: boolean;
}

export function resolveHolidayDate(h: HolidayLike): string | null {
  if (h.fecha) return h.fecha;
  if (h.recurrente && h.mes && h.dia) {
    const now = new Date();
    const year = now.getFullYear();
    let d = new Date(year, h.mes - 1, h.dia);
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    if (d < today) d = new Date(year + 1, h.mes - 1, h.dia);
    return toLocalDateStr(d);
  }
  return null;
}

export function isWorkDayForDate(
  dateStr: string | null,
  holidays: HolidayLike[]
): boolean {
  if (!dateStr) return false;
  const d = new Date(`${dateStr}T12:00:00`);
  const dow = d.getDay();
  if (dow === 0 || dow === 6) return false;

  const isHoliday = holidays.some(h => {
    if (h.activo === false) return false;
    return resolveHolidayDate(h) === dateStr;
  });
  return !isHoliday;
}

export function filterNextHolidays<T extends HolidayLike>(
  holidays: T[],
  today: string,
  count = 3
): (T & { fecha: string })[] {
  const resolved = holidays
    .filter(h => h.activo !== false)
    .map(h => {
      const fecha = resolveHolidayDate(h);
      return fecha ? { ...h, fecha } : null;
    })
    .filter((h): h is T & { fecha: string } => !!h && !!h.fecha && h.fecha >= today);

  return resolved
    .sort((a, b) => a.fecha.localeCompare(b.fecha))
    .slice(0, count);
}