import { Institute } from '../data-access/institute.model';

export function filterInstitutes(
  list: Institute[],
  term: string,
  status: string
): Institute[] {
  const t = term.toLowerCase().trim();
  return list.filter(i => {
    const matchesTerm =
      !t ||
      (i.name ?? '').toLowerCase().includes(t) ||
      (i.acronyms ?? '').toLowerCase().includes(t);

    const matchesStatus =
      status === 'ALL' ||
      (status === 'ACTIVE' && i.active) ||
      (status === 'INACTIVE' && !i.active);

    return matchesTerm && matchesStatus;
  });
}