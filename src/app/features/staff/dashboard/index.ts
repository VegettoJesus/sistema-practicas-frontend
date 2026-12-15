export { DASHBOARD_ROUTES } from './feature-dashboard';
export { AdminDashboardComponent } from './feature-dashboard';

export { DashboardStore } from './data-access/dashboard-store.service';
export { DashboardApiService } from './data-access/dashboard-api.service';

export type {
  PractitionerRaw, AttendanceRaw, EvaluationRaw, JustificationRaw,
  HolidayRaw, PeriodRaw, ScheduleRaw, ScheduleExceptionRaw
} from './data-access/dashboard-raw.model';

export type {
  Kpi, KpiAccent, CareerStat, Activity, DoughnutLegend, HolidayVM
} from './data-access/dashboard.models';

export {
  toLocalDateStr, todayStr,
  buildLastWeeks, isoWeekNumber,
  normalizeEstado, approvedJustificationIds, summarizeAttendances,
  distributePercentages,
  resolveHolidayDate, isWorkDayForDate, filterNextHolidays,
  getDayOfWeek1To7, parseTimeToMinutes, resolveShiftForPractitioner
} from './util';