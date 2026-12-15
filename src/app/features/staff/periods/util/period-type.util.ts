import { PERIOD_TYPES } from '../data-access/period.model';

export function periodTypeLabel(type: string): string {
  return PERIOD_TYPES.find(t => t.value === type)?.label ?? type;
}

export function periodTypeColor(type: string): string {
  const map: Record<string, string> = {
    MENSUAL:    'blue',
    BIMESTRAL:  'indigo',
    TRIMESTRAL: 'purple',
    SEMESTRAL:  'emerald',
    ANUAL:      'amber'
  };
  return map[type?.toUpperCase()] ?? 'gray';
}