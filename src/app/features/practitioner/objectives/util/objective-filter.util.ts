import { Objective } from '../data-access/objective.model';

export function filterObjectives(
  objectives: Objective[], term: string, status: string, _practitionerId: string
): Objective[] {
  const t = term.toLowerCase().trim();
  return objectives.filter(o => {
    const matchesTerm =
      !t ||
      (o.title ?? '').toLowerCase().includes(t) ||
      (o.description ?? '').toLowerCase().includes(t);
    const matchesStatus = status === 'ALL' || o.status === status;
    return matchesTerm && matchesStatus;
  });
}