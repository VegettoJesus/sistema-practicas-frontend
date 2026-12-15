import { Attendance } from '../data-access/attendance.model';

export function filterAttendances(
  attendances: Attendance[],
  term: string,
  status: string,
  dateFrom: string,
  dateTo: string
): Attendance[] {
  const t = term.toLowerCase().trim();
  return attendances.filter(a => {
    const matchesTerm =
      !t ||
      (a.practitionerName ?? '').toLowerCase().includes(t) ||
      (a.observation ?? '').toLowerCase().includes(t);

    const matchesStatus = status === 'ALL' || a.status === status;

    const matchesDate =
      (!dateFrom || a.date >= dateFrom) &&
      (!dateTo || a.date <= dateTo);

    return matchesTerm && matchesStatus && matchesDate;
  });
}