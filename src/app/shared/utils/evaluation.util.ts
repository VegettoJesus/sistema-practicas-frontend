import { Criterion } from '../../features/staff/evaluation-criteria/data-access/criterion.model';

export function calculateWeightedAverage(
  scores: Map<string, number | null | undefined>,
  criteria: Criterion[]
): number {
  let totalWeightedScore = 0;
  let totalWeight = 0;

  for (const c of criteria) {
    if (c.weight == null) continue;

    const score = scores.get(c.id);
    if (score === undefined || score === null) continue;

    totalWeightedScore += (score * c.weight) / 100;
    totalWeight += c.weight;
  }

  if (totalWeight === 0) return 0;
  return (totalWeightedScore / totalWeight) * 100;
}

export function gradeStatus(average: number): 'excellent' | 'good' | 'pass' | 'fail' {
  if (average >= 18) return 'excellent';
  if (average >= 14) return 'good';
  if (average >= 11) return 'pass';
  return 'fail';
}

export function formatWeight(w: number | null | undefined): string {
  if (w == null) return '—';
  return `${w.toFixed(2).replace(/\.00$/, '')}%`;
}

export function formatAverage(n: number | undefined | null): string {
  if (n === undefined || n === null) return '—';
  return n.toFixed(2).replace(/\.?0+$/, '');
}