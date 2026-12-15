import { Period } from '../data-access/period.model';

export function filterPeriods(
  list: Period[],
  term: string,
  status: string,
  type: string
): Period[] {
  const t = term.toLowerCase().trim();
  return list.filter(p => {
    const matchesTerm = !t || (p.name ?? '').toLowerCase().includes(t);
    const matchesStatus =
      status === 'ALL' ||
      (status === 'ACTIVE' && p.active) ||
      (status === 'INACTIVE' && !p.active);
    const matchesType = type === 'ALL' || p.type === type;
    return matchesTerm && matchesStatus && matchesType;
  });
}