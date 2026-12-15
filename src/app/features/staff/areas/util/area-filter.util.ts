import { Area } from '../data-access/area.model';

export function filterAreas(areas: Area[], term: string, status: string): Area[] {
  const t = term.toLowerCase().trim();
  return areas.filter(a => {
    const matchesTerm =
      !t ||
      (a.name ?? '').toLowerCase().includes(t) ||
      (a.description ?? '').toLowerCase().includes(t) ||
      (a.managerName ?? '').toLowerCase().includes(t);

    const matchesStatus =
      status === 'ALL' ||
      (status === 'ACTIVE' && a.active) ||
      (status === 'INACTIVE' && !a.active);

    return matchesTerm && matchesStatus;
  });
}