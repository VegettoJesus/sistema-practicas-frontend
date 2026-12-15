import { JUSTIFICATION_TYPES } from '../data-access/justification.model';

export function justificationTypeLabel(t: string): string {
  return JUSTIFICATION_TYPES.find(x => x.value === t)?.label ?? t;
}

export function justificationStatusLabel(s: string): string {
  const map: Record<string, string> = {
    PENDIENTE: 'Pendiente',
    APROBADA:  'Aprobada',
    RECHAZADA: 'Rechazada'
  };
  return map[s] ?? s;
}

export function justificationStatusColor(s: string): string {
  const map: Record<string, string> = {
    PENDIENTE: 'warning',
    APROBADA:  'success',
    RECHAZADA: 'danger'
  };
  return map[s] ?? 'inactive';
}