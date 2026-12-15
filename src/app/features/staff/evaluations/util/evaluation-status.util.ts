export function evaluationStatusLabel(status: string): string {
  const map: Record<string, string> = {
    BORRADOR:   'Borrador',
    COMPLETADA: 'Completada',
    ANULADA:    'Anulada'
  };
  return map[status] ?? status;
}

export function evaluationStatusColor(status: string): string {
  const map: Record<string, string> = {
    BORRADOR:   'warning',
    COMPLETADA: 'success',
    ANULADA:    'danger'
  };
  return map[status] ?? 'gray';
}

export function canEdit(status: string): boolean {
  return status === 'BORRADOR';
}

export function canFinalize(status: string, notesCount: number, totalCriteria: number): boolean {
  return status === 'BORRADOR' && totalCriteria > 0 && notesCount >= totalCriteria;
}