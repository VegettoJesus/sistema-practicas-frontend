export function roleColor(name: string): string {
  const map: Record<string, string> = {
    ADMIN: 'indigo',
    RRHH: 'blue',
    PRACTICANTE: 'purple'
  };
  return map[name?.toUpperCase()] ?? 'gray';
}

export function roleLabel(name: string): string {
  const map: Record<string, string> = {
    ADMIN: 'Administrador',
    RRHH: 'Recursos Humanos',
    PRACTICANTE: 'Practicante'
  };
  return map[name?.toUpperCase()] ?? name;
}