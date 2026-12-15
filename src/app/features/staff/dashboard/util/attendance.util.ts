export type EstadoNorm = 'PRESENTE' | 'TARDANZA' | 'FALTA' | 'JUSTIFICADO' | 'OTRO';

export interface AttendanceLike {
  id: string;
  estado: string;
}

export interface JustificationLike {
  estado: string;
  asistenciaId?: string;
}

export interface AttendanceSummary {
  presente: number;
  tardanza: number;
  falta: number;
  justificado: number;
  otro: number;
  total: number;
}

export function normalizeEstado(estado?: string): EstadoNorm {
  if (!estado) return 'OTRO';
  const up = estado.toUpperCase().trim().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  if (up === 'PRESENTE') return 'PRESENTE';
  if (up === 'TARDANZA' || up === 'TARDE' || up === 'TARDIO') return 'TARDANZA';
  if (up === 'FALTA' || up === 'AUSENTE' || up === 'INASISTENCIA') return 'FALTA';
  if (up === 'JUSTIFICADO' || up === 'JUSTIFICADA') return 'JUSTIFICADO';
  return 'OTRO';
}

export function approvedJustificationIds(justifications: JustificationLike[]): Set<string> {
  const set = new Set<string>();
  for (const j of justifications) {
    const est = (j.estado ?? '').toUpperCase().trim();
    if ((est === 'APROBADA' || est === 'APROBADO') && j.asistenciaId) {
      set.add(j.asistenciaId);
    }
  }
  return set;
}

export function summarizeAttendances(
  list: AttendanceLike[],
  approvedIds: Set<string>
): AttendanceSummary {
  let presente = 0, tardanza = 0, falta = 0, justificado = 0, otro = 0;

  for (const a of list) {
    const e = normalizeEstado(a.estado);
    if (e === 'PRESENTE') presente++;
    else if (e === 'TARDANZA') tardanza++;
    else if (e === 'FALTA') {
      if (approvedIds.has(a.id)) justificado++;
      else falta++;
    }
    else if (e === 'JUSTIFICADO') justificado++;
    else otro++;
  }

  return { presente, tardanza, falta, justificado, otro, total: list.length };
}