import { User } from '../data-access/user.model';

export function filterUsers(
  users: User[],
  term: string,
  status: 'ALL' | 'ACTIVE' | 'INACTIVE'
): User[] {
  const t = term.toLowerCase().trim();
  return users.filter(u => {
    const fullName = `${u.firstName} ${u.lastName}`.toLowerCase();
    const matchesTerm =
      !t ||
      fullName.includes(t) ||
      (u.email ?? '').toLowerCase().includes(t);

    const matchesStatus =
      status === 'ALL' ||
      (status === 'ACTIVE' && u.active) ||
      (status === 'INACTIVE' && !u.active);

    return matchesTerm && matchesStatus;
  });
}