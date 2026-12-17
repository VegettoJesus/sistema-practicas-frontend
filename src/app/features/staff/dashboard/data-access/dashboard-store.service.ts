import { Injectable, computed, inject } from '@angular/core';
import { httpResource } from '@angular/common/http';
import type { ChartConfiguration, ChartData } from 'chart.js';

import { DashboardApiService } from './dashboard-api.service';
import {
  AttendanceRaw, EvaluationRaw, HolidayRaw, JustificationRaw,
  PeriodRaw, PractitionerRaw, ScheduleExceptionRaw, ScheduleRaw
} from './dashboard-raw.model';
import {
  Activity, CareerStat, DoughnutLegend, HolidayVM, Kpi
} from './dashboard.models';

import {
  approvedJustificationIds,
  buildLastWeeks,
  distributePercentages,
  filterNextHolidays,
  isWorkDayForDate,
  normalizeEstado,
  resolveShiftForPractitioner,
  summarizeAttendances,
  todayStr
} from '../util';

const CHART_COLORS = {
  presente:    '#0d6efd',
  tardanza:    '#ffc107',
  falta:       '#dc3545',
  justificado: '#198754'
} as const;

@Injectable()
export class DashboardStore {
  private api = inject(DashboardApiService);
  private base = this.api.baseUrl;

  private readonly resources = {
    practitioners:      httpResource<PractitionerRaw[]>(() => ({ url: `${this.base}/practicantes` })),
    attendances:        httpResource<AttendanceRaw[]>(() => ({ url: `${this.base}/asistencias` })),
    evaluations:        httpResource<EvaluationRaw[]>(() => ({ url: `${this.base}/evaluaciones` })),
    periods:            httpResource<PeriodRaw[]>(() => ({ url: `${this.base}/periodos` })),
    holidays:           httpResource<HolidayRaw[]>(() => ({ url: `${this.base}/feriados` })),
    justifications:     httpResource<JustificationRaw[]>(() => ({ url: `${this.base}/justificaciones` })),
    schedules:          httpResource<ScheduleRaw[]>(() => ({ url: `${this.base}/horarios` })),
    scheduleExceptions: httpResource<ScheduleExceptionRaw[]>(() => ({ url: `${this.base}/horarios-excepciones` }))
  };

  readonly practitioners      = computed<PractitionerRaw[]>(()     => this.resources.practitioners.hasValue()      ? this.resources.practitioners.value()      : []);
  readonly attendances        = computed<AttendanceRaw[]>(()       => this.resources.attendances.hasValue()        ? this.resources.attendances.value()        : []);
  readonly evaluations        = computed<EvaluationRaw[]>(()       => this.resources.evaluations.hasValue()        ? this.resources.evaluations.value()        : []);
  readonly periods            = computed<PeriodRaw[]>(()           => this.resources.periods.hasValue()            ? this.resources.periods.value()            : []);
  readonly holidays           = computed<HolidayRaw[]>(()          => this.resources.holidays.hasValue()           ? this.resources.holidays.value()           : []);
  readonly justifications     = computed<JustificationRaw[]>(()    => this.resources.justifications.hasValue()     ? this.resources.justifications.value()     : []);
  readonly schedules          = computed<ScheduleRaw[]>(()         => this.resources.schedules.hasValue()          ? this.resources.schedules.value()          : []);
  readonly scheduleExceptions = computed<ScheduleExceptionRaw[]>(() => this.resources.scheduleExceptions.hasValue() ? this.resources.scheduleExceptions.value() : []);
  readonly loading = computed(() => {
    const r = this.resources;
    return r.practitioners.isLoading()
        || r.attendances.isLoading()
        || r.evaluations.isLoading()
        || r.periods.isLoading()
        || r.holidays.isLoading()
        || r.justifications.isLoading()
        || r.schedules.isLoading()
        || r.scheduleExceptions.isLoading();
  });

  readonly error = computed(() => {
    const r = this.resources;
    const all = [
      r.practitioners, r.attendances, r.evaluations, r.periods,
      r.holidays, r.justifications, r.schedules, r.scheduleExceptions
    ];

    if (all.every(x => x.error())) {
      const status = all[0].statusCode();
      return status === 403
        ? 'No tienes permisos para ver el panel.'
        : 'No se pudieron cargar los datos del panel.';
    }
    return null;
  });

  reload(): void {
    Object.values(this.resources).forEach(r => r.reload());
  }

  private approvedAsistenciaIds = computed<Set<string>>(() =>
    approvedJustificationIds(this.justifications())
  );

  private summarize(list: AttendanceRaw[]) {
    return summarizeAttendances(list, this.approvedAsistenciaIds());
  }

  readonly lastAttendanceDate = computed<string | null>(() => {
    const atts = this.attendances();
    if (!atts.length) return null;
    return [...atts].map(a => a.fecha).sort((a, b) => b.localeCompare(a))[0];
  });

  readonly dataDate = computed<string | null>(() => todayStr());
  readonly dataDateIsToday = computed<boolean>(() => this.dataDate() === todayStr());

  private attendancesForDataDate = computed<AttendanceRaw[]>(() => {
    const d = this.dataDate();
    return d ? this.attendances().filter(a => a.fecha === d) : [];
  });

  private unregisteredSummary = computed(() => {
    const d = this.dataDate();
    if (!d) return { missingAfterShift: 0, pendingShift: 0, exempt: 0, notScheduled: 0, total: 0 };

    const activos = this.practitioners().filter(p => p.estado === 'ACTIVO');
    const registeredIds = new Set(
      this.attendances().filter(a => a.fecha === d).map(a => a.practicanteId)
    );

    const isToday = d === todayStr();
    const now = new Date();
    const nowMin = now.getHours() * 60 + now.getMinutes();

    let missingAfterShift = 0, pendingShift = 0, exempt = 0, notScheduled = 0;

    for (const p of activos) {
      if (registeredIds.has(p.id)) continue;

      const shift = resolveShiftForPractitioner(
        p.id, d, this.schedules(), this.scheduleExceptions()
      );

      if (shift.exempt) { exempt++; continue; }
      if (!shift.hasSchedule) { notScheduled++; continue; }

      if (isToday && shift.horaFinMin !== null && nowMin < shift.horaFinMin) {
        pendingShift++; continue;
      }
      if (isToday && shift.horaFinMin === null && nowMin < 23 * 60 + 59) {
        pendingShift++; continue;
      }
      missingAfterShift++;
    }

    return { missingAfterShift, pendingShift, exempt, notScheduled, total: activos.length };
  });

  readonly kpis = computed<Kpi[]>(() => {
    const activos = this.practitioners().filter(p => p.estado === 'ACTIVO').length;
    const dataDate = this.dataDate();
    const workDay = isWorkDayForDate(dataDate, this.holidays());
    const isToday = this.dataDateIsToday();
    const hoy = this.attendancesForDataDate();
    const s = this.summarize(hoy);

    const asistieron = s.presente + s.tardanza;
    const registrados = hoy.length;
    const unreg = this.unregisteredSummary();
    const sinRegistro = unreg.missingAfterShift;
    const enHorario = unreg.pendingShift;
    const noAplica = !workDay;

    const pct = (!noAplica && activos > 0) ? Math.round((asistieron / activos) * 100) : 0;
    const faltasEfectivas = workDay ? s.falta + sinRegistro : 0;
    const dateLabel = (!isToday && dataDate) ? ` (${dataDate})` : '';

    const subAsistencia = noAplica
      ? 'No aplica (feriado / fin de semana)'
      : `${pct}% de los activos · ${registrados} registrados`;

    const subTardanzas = registrados > 0
      ? `${s.tardanza}/${registrados} de los que registraron`
      : 'Sin registros';

    const subFaltas = !workDay
      ? 'No aplica'
      : enHorario > 0
        ? `${s.falta} registradas + ${sinRegistro} sin registro · ${enHorario} aún en horario`
        : sinRegistro > 0
          ? `${s.falta} registradas + ${sinRegistro} sin registro`
          : `${s.falta} registradas`;

    return [
      {
        title: 'Practicantes activos',
        value: activos,
        icon: 'bi-people-fill',
        accent: 'primary',
        subtitle: `${this.practitioners().filter(p => p.estado === 'INACTIVO').length} inactivos`
      },
      {
        title: `Asistencia ${isToday ? 'de hoy' : dateLabel}`,
        value: noAplica ? 0 : asistieron,
        suffix: noAplica ? '' : `/${activos}`,
        icon: 'bi-check-circle-fill',
        accent: 'success',
        subtitle: subAsistencia
      },
      {
        title: `Tardanzas${isToday ? ' (hoy)' : dateLabel}`,
        value: s.tardanza,
        icon: 'bi-clock-fill',
        accent: 'warning',
        subtitle: subTardanzas
      },
      {
        title: `Faltas${isToday ? ' (hoy)' : dateLabel}`,
        value: faltasEfectivas,
        icon: 'bi-x-circle-fill',
        accent: 'danger',
        subtitle: subFaltas
      }
    ];
  });

  readonly weeklyChartData = computed<ChartConfiguration<'line'>['data']>(() => {
    const weeks = buildLastWeeks(5);
    const atts = this.attendances();

    const data = weeks.map(w => {
      const list = atts.filter(a => a.fecha >= w.start && a.fecha <= w.end);
      const s = this.summarize(list);
      return s.total > 0 ? Math.round(((s.presente + s.tardanza) / s.total) * 100) : 0;
    });

    return {
      labels: weeks.map(w => w.label),
      datasets: [{
        data,
        label: 'Asistencia %',
        backgroundColor: 'rgba(13, 110, 253, 0.2)',
        borderColor: '#0d6efd',
        pointBackgroundColor: '#0d6efd',
        pointBorderColor: '#fff',
        pointHoverBackgroundColor: '#fff',
        pointHoverBorderColor: '#0d6efd',
        fill: 'origin',
        tension: 0.4
      }]
    };
  });

  readonly lineChartOptions: ChartConfiguration<'line'>['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { display: false } },
    scales: {
      y: {
        min: 0, max: 100,
        ticks: { callback: (value) => (typeof value === 'number' ? `${value}%` : `${value}`) }
      },
      x: { grid: { display: false } }
    }
  };

  private doughnutBuckets = computed(() => {
    const dataDate = this.dataDate();
    const workDay = isWorkDayForDate(dataDate, this.holidays());

    if (!workDay) {
      return [{ label: 'No aplica', count: 0, color: '#cbd5e1', hover: '#94a3b8', percent: 0 }];
    }

    const s = this.summarize(this.attendancesForDataDate());
    const unreg = this.unregisteredSummary();
    const sinRegistro = unreg.missingAfterShift;

    const items: { label: string; count: number; color: string; hover: string }[] = [
      { label: 'Presente',    count: s.presente,    color: CHART_COLORS.presente,    hover: '#0b5ed7' },
      { label: 'Tardanza',    count: s.tardanza,    color: CHART_COLORS.tardanza,    hover: '#e0a800' },
      { label: 'Falta',       count: s.falta,       color: CHART_COLORS.falta,       hover: '#bb2d3b' },
      { label: 'Justificado', count: s.justificado, color: CHART_COLORS.justificado, hover: '#157347' }
    ];

    if (sinRegistro > 0) {
      items.push({ label: 'Sin registro', count: sinRegistro, color: '#94a3b8', hover: '#64748b' });
    }
    if (s.otro > 0) {
      items.push({ label: 'Otro', count: s.otro, color: '#cbd5e1', hover: '#94a3b8' });
    }

    const pcts = distributePercentages(items.map(i => i.count));
    return items.map((it, i) => ({ ...it, percent: pcts[i] }));
  });

  readonly doughnutChartData = computed<ChartData<'doughnut'>>(() => {
    const b = this.doughnutBuckets();
    return {
      labels: b.map(x => x.label),
      datasets: [{
        data: b.map(x => x.percent),
        backgroundColor: b.map(x => x.color),
        hoverBackgroundColor: b.map(x => x.hover),
        borderWidth: 0
      }]
    };
  });

  readonly doughnutChartOptions: ChartConfiguration<'doughnut'>['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '72%',
    plugins: { legend: { display: false }, tooltip: { enabled: false } }
  };

  readonly doughnutLegend = computed<DoughnutLegend[]>(() =>
    this.doughnutBuckets().map(x => ({ label: x.label, value: x.percent, color: x.color }))
  );

  readonly doughnutTotal = computed(() =>
    this.doughnutBuckets().reduce((acc, x) => acc + x.count, 0)
  );

  readonly asistenciaPercent = computed<number | null>(() => {
    const d = this.dataDate();
    if (!isWorkDayForDate(d, this.holidays())) return null;
    const activos = this.practitioners().filter(p => p.estado === 'ACTIVO').length;
    if (activos === 0) return null;
    const s = this.summarize(this.attendancesForDataDate());
    return Math.round(((s.presente + s.tardanza) / activos) * 100);
  });

  readonly rawStats = computed(() => this.summarize(this.attendances()));

  readonly careersStats = computed<CareerStat[]>(() => {
    const activos = this.practitioners().filter(p => p.estado === 'ACTIVO');
    const map = new Map<string, number>();
    for (const p of activos) {
      const key = p.carreraNombre ?? 'Sin carrera';
      map.set(key, (map.get(key) ?? 0) + 1);
    }
    const total = activos.length || 1;
    return Array.from(map.entries())
      .map(([name, count]) => ({ name, count, percentage: Math.round((count / total) * 100) }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);
  });

  readonly recentActivities = computed<Activity[]>(() => {
    const items: Activity[] = [];

    this.evaluations().slice(0, 5).forEach(e => {
      items.push({
        id: `ev-${e.id}`,
        title: 'Evaluación registrada',
        description: `${e.practicanteNombre ?? '—'} · ${e.periodoNombre ?? '—'}`,
        time: new Date(e.updatedAt ?? e.createdAt ?? e.fechaEvaluacion ?? Date.now()),
        icon: 'bi-star-fill'
      });
    });

    this.justifications().slice(0, 3).forEach(j => {
      items.push({
        id: `ju-${j.id}`,
        title: 'Justificación',
        description: `${j.practicanteNombre ?? '—'} · ${j.tipo}`,
        time: new Date(j.createdAt ?? Date.now()),
        icon: 'bi-file-earmark-medical-fill'
      });
    });

    this.attendances()
      .filter(a => {
        const e = normalizeEstado(a.estado);
        return e === 'TARDANZA' || e === 'FALTA';
      })
      .slice(0, 3)
      .forEach(a => {
        const e = normalizeEstado(a.estado);
        items.push({
          id: `as-${a.id}`,
          title: e === 'FALTA' ? 'Falta registrada' : 'Tardanza registrada',
          description: `${a.practicanteNombre ?? '—'} · ${a.fecha}`,
          time: new Date(`${a.fecha}T08:00:00`),
          icon: e === 'FALTA' ? 'bi-x-circle-fill' : 'bi-clock-fill'
        });
      });

    return items.sort((a, b) => b.time.getTime() - a.time.getTime()).slice(0, 6);
  });

  readonly nextHolidays = computed<HolidayVM[]>(() => {
    const today = todayStr();
    return filterNextHolidays(this.holidays(), today, 3).map(h => ({
      id: h.id,
      fecha: h.fecha!,
      nombre: h.nombre,
      tipo: h.tipo
    }));
  });

  readonly currentPeriod = computed<PeriodRaw | null>(
    () => this.periods().find(p => p.activo) ?? null
  );
}