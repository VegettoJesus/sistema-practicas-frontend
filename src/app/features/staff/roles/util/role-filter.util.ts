import { Role } from '../data-access/role.model';

export function filterRoles(list: Role[], term: string): Role[] {
  const t = term.toLowerCase().trim();
  if (!t) return list;
  return list.filter(r =>
    (r.name ?? '').toLowerCase().includes(t) ||
    (r.description ?? '').toLowerCase().includes(t)
  );
}