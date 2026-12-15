import { University } from '../data-access/university.model';

export function filterUniversities(
  list: University[],
  term: string,
  status: string
): University[] {
  const t = term.toLowerCase().trim();
  return list.filter(u => {
    const matchesTerm =
      !t ||
      (u.name ?? '').toLowerCase().includes(t) ||
      (u.acronyms ?? '').toLowerCase().includes(t);

    const matchesStatus =
      status === 'ALL' ||
      (status === 'ACTIVE' && u.active) ||
      (status === 'INACTIVE' && !u.active);

    return matchesTerm && matchesStatus;
  });
}