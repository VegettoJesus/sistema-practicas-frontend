export function criterionAreaLabel(areaName?: string | null): string {
  return areaName ?? 'Todas las áreas';
}

export function criterionWeightLabel(w?: number | null): string {
  return w != null ? `${w.toFixed(2).replace(/\.00$/, '')}%` : 'Agrupación';
}

export function isGrouping(c: { weight?: number | null }): boolean {
  return c.weight === null || c.weight === undefined;
}