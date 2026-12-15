import { Schedule, ScheduleException } from '../data-access/schedule.model';

export function sortSchedules(list: Schedule[]): Schedule[] {
  return [...list].sort((a, b) => {
    if (a.dayOfWeek !== b.dayOfWeek) return a.dayOfWeek - b.dayOfWeek;
    return a.startTime.localeCompare(b.startTime);
  });
}

export function sortExceptions(list: ScheduleException[]): ScheduleException[] {
  return [...list].sort((a, b) => b.date.localeCompare(a.date));
}