import { Career } from '../data-access/career.model';

export function filterCareers(
  list: Career[],
  term: string,
  status: string
): Career[] {
  const t = term.toLowerCase().trim();
  return list.filter(c => {
    const matchesTerm = !t || (c.name ?? '').toLowerCase().includes(t);

    const matchesStatus =
      status === 'ALL' ||
      (status === 'ACTIVE' && c.active) ||
      (status === 'INACTIVE' && !c.active);

    return matchesTerm && matchesStatus;
  });
}