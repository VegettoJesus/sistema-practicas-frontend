import { Holiday } from '../data-access/holiday.model';

export function filterHolidays(
  list: Holiday[],
  term: string,
  type: string,
  status: string
): Holiday[] {
  const t = term.toLowerCase().trim();
  return list.filter(h => {
    const matchesTerm =
      !t ||
      h.name.toLowerCase().includes(t) ||
      (h.type ?? '').toLowerCase().includes(t);

    const matchesType = type === 'ALL' || h.type === type;
    const matchesStatus =
      status === 'ALL' ||
      (status === 'ACTIVE' && h.active) ||
      (status === 'INACTIVE' && !h.active);

    return matchesTerm && matchesType && matchesStatus;
  });
}