import { Evaluation } from '../data-access/evaluation.model';

export function filterEvaluations(
  evaluations: Evaluation[],
  term: string,
  status: string
): Evaluation[] {
  const t = term.toLowerCase().trim();

  return evaluations.filter(e => {
    const matchesTerm =
      !t ||
      (e.practitionerName ?? '').toLowerCase().includes(t) ||
      (e.evaluatorName ?? '').toLowerCase().includes(t) ||
      (e.periodName ?? '').toLowerCase().includes(t);

    const matchesStatus = status === 'ALL' || e.status === status;
    return matchesTerm && matchesStatus;
  });
}