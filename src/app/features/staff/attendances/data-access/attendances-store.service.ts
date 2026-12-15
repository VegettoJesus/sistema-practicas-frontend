import { Injectable, computed, inject, signal } from '@angular/core';
import { forkJoin } from 'rxjs';
import { AttendancesApiService } from './attendances-api.service';
import { JustificationsApiService } from './justifications-api.service';
import { Attendance } from './attendance.model';
import { Justification } from './justification.model';
import { filterAttendances } from '../util/attendance-filter.util';

@Injectable()  
export class AttendancesStore {
  private attendanceApi = inject(AttendancesApiService);
  private justificationApi = inject(JustificationsApiService);

  private readonly _attendances = signal<Attendance[]>([]);
  private readonly _justifications = signal<Map<string, Justification>>(new Map());
  private readonly _loading = signal(false);
  private readonly _error = signal<string | null>(null);

  readonly attendances = this._attendances.asReadonly();
  readonly justificationsByAttendance = this._justifications.asReadonly();
  readonly loading = this._loading.asReadonly();
  readonly error = this._error.asReadonly();
  readonly search = signal('');
  readonly statusFilter = signal<string>('ALL');
  readonly dateFrom = signal<string>(this.todayStr());
  readonly dateTo = signal<string>(this.todayStr());
  readonly currentPage = signal(1);
  readonly pageSize = signal(10);

  readonly filtered = computed(() =>
    filterAttendances(
      this._attendances(),
      this.search(),
      this.statusFilter(),
      this.dateFrom(),
      this.dateTo()
    )
  );

  readonly totalItems = computed(() => this.filtered().length);

  load(): void {
    this._loading.set(true);
    this._error.set(null);

    forkJoin({
      attendances: this.attendanceApi.list(),
      justifications: this.justificationApi.list()
    }).subscribe({
      next: ({ attendances, justifications }) => {
        this._attendances.set(attendances);
        const map = new Map<string, Justification>();
        justifications.forEach(j => {
          if (j.status !== 'RECHAZADA') map.set(j.attendanceId, j);
        });
        this._justifications.set(map);
        this._loading.set(false);
      },
      error: err => {
        console.error(err);
        this._error.set('No se pudieron cargar las asistencias.');
        this._loading.set(false);
      }
    });
  }

  remove(attendanceId: string) {
    return this.attendanceApi.remove(attendanceId);
  }

  markRemoved(id: string): void {
    this._attendances.update(list => list.filter(x => x.id !== id));
  }

  justificationFor(a: Attendance): Justification | undefined {
    return this._justifications().get(a.id);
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
  setPage(page: number): void { this.currentPage.set(page); }
  setPageSize(size: number): void { this.pageSize.set(size); this.currentPage.set(1); }

  private todayStr(): string {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }
}