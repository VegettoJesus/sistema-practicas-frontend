import { Injectable, computed, inject, signal } from '@angular/core';
import { httpResource } from '@angular/common/http';

import { environment } from '@env';
import { AttendancesApiService } from './attendances-api.service';
import { Attendance, AttendanceDTO, AttendancePayload } from './attendance.model';
import { Justification, JustificationDTO } from './justification.model';
import { toAttendanceModel } from '../util/attendance.mapper';
import { toJustificationModel } from '../util/justification.mapper';
import { filterAttendances } from '../util/attendance-filter.util';

@Injectable()
export class AttendancesStore {
  private attendanceApi = inject(AttendancesApiService);

  private readonly attendancesResource = httpResource<AttendanceDTO[]>(() => ({
    url: `${environment.apiUrl}/asistencias`
  }));

  private readonly justificationsResource = httpResource<JustificationDTO[]>(() => ({
    url: `${environment.apiUrl}/justificaciones`
  }));

  readonly search = signal('');
  readonly statusFilter = signal<string>('ALL');
  readonly dateFrom = signal<string>(this.todayStr());
  readonly dateTo = signal<string>(this.todayStr());
  readonly currentPage = signal(1);
  readonly pageSize = signal(10);

  readonly attendances = computed<Attendance[]>(() => {
    if (!this.attendancesResource.hasValue()) return [];
    return this.attendancesResource.value().map(toAttendanceModel);
  });

  readonly justificationsByAttendance = computed<Map<string, Justification>>(() => {
    const map = new Map<string, Justification>();
    if (!this.justificationsResource.hasValue()) return map;
    this.justificationsResource.value().forEach(dto => {
      const j = toJustificationModel(dto, environment.fileBaseUrl);
      if (j.status !== 'RECHAZADA') map.set(j.attendanceId, j);
    });
    return map;
  });

  readonly loading = computed(() =>
    this.attendancesResource.isLoading() || this.justificationsResource.isLoading()
  );

  readonly error = computed(() => {
    if (this.attendancesResource.error()) {
      return this.attendancesResource.statusCode() === 403
        ? 'No tienes permisos para ver asistencias.'
        : 'No se pudieron cargar las asistencias.';
    }
    return null;
  });

  readonly filtered = computed(() =>
    filterAttendances(
      this.attendances(),
      this.search(),
      this.statusFilter(),
      this.dateFrom(),
      this.dateTo()
    )
  );

  readonly totalItems = computed(() => this.filtered().length);

  reload(): void {
    this.attendancesResource.reload();
    this.justificationsResource.reload();
  }

  async create(payload: AttendancePayload): Promise<Attendance> {
    const created = await this.attendanceApi.create(payload);
    this.attendancesResource.reload();
    return created;
  }

  async update(id: string, payload: AttendancePayload): Promise<Attendance> {
    const updated = await this.attendanceApi.update(id, payload);
    this.attendancesResource.reload();
    return updated;
  }

  async remove(id: string): Promise<void> {
    await this.attendanceApi.remove(id);
    this.attendancesResource.reload();
  }

  justificationFor(a: Attendance): Justification | undefined {
    return this.justificationsByAttendance().get(a.id);
  }

  setSearch(v: string): void { this.search.set(v); this.currentPage.set(1); }
  setStatus(v: string): void { this.statusFilter.set(v); this.currentPage.set(1); }
  setDateFrom(v: string): void { this.dateFrom.set(v); this.currentPage.set(1); }
  setDateTo(v: string): void { this.dateTo.set(v); this.currentPage.set(1); }
  clearDates(): void { this.dateFrom.set(''); this.dateTo.set(''); this.currentPage.set(1); }
  setTodayRange(): void {
    const today = this.todayStr();
    this.dateFrom.set(today);
    this.dateTo.set(today);
    this.currentPage.set(1);
  }
  setPageEvent(e: { page: number; pageSize: number }): void {
    this.pageSize.set(e.pageSize);
    this.currentPage.set(e.page);
  }
  setPageSize(size: number): void { this.pageSize.set(size); this.currentPage.set(1); }

  private todayStr(): string {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }
}