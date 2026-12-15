import { Criterion } from '../data-access/criterion.model';

export function filterCriteria(
  criteria: Criterion[],
  term: string,
  areaFilter: string,
  statusFilter: string
): Criterion[] {
  const t = term.toLowerCase().trim();

  return criteria.filter(c => {
    const matchesTerm =
      !t ||
      c.name.toLowerCase().includes(t) ||
      (c.areaName ?? '').toLowerCase().includes(t);

    const matchesArea =
      areaFilter === 'ALL' ||
      (areaFilter === 'GLOBAL' && c.areaId === null) ||
      c.areaId === areaFilter;

    const matchesStatus =
      statusFilter === 'ALL' ||
      (statusFilter === 'ACTIVE' && c.active) ||
      (statusFilter === 'INACTIVE' && !c.active);

    return matchesTerm && matchesArea && matchesStatus;
  });
}