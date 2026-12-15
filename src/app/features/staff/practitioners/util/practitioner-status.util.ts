export function practitionerStatusClass(status?: string): string {
  switch (status) {
    case 'ACTIVO':   return 'status-active';
    case 'INACTIVO': return 'status-inactive';
    case 'RETIRADO': return 'status-retired';
    default:         return 'status-inactive';
  }
}

export function practitionerTypeLabel(type?: string): string {
  if (!type) return '—';
  return type === 'PROFESIONAL' ? 'Profesional' : 'Pre Prof.';
}

export function practitionerTypeIsPro(type?: string): boolean {
  return type === 'PROFESIONAL';
}

export function initialsFromName(name?: string): string {
  if (!name) return '?';
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map(n => n[0].toUpperCase())
    .join('');
}