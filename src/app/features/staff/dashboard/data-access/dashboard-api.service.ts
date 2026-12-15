import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, catchError, forkJoin, of } from 'rxjs';
import {
  AttendanceRaw, EvaluationRaw, HolidayRaw, JustificationRaw,
  PeriodRaw, PractitionerRaw, ScheduleExceptionRaw, ScheduleRaw
} from './dashboard-raw.model';

export interface DashboardBulkData {
  practitioners: PractitionerRaw[];
  attendances: AttendanceRaw[];
  evaluations: EvaluationRaw[];
  periods: PeriodRaw[];
  holidays: HolidayRaw[];
  justifications: JustificationRaw[];
  schedules: ScheduleRaw[];
  scheduleExceptions: ScheduleExceptionRaw[];
}

@Injectable({ providedIn: 'root' })
export class DashboardApiService {
  private http = inject(HttpClient);
  private API = 'http://localhost:8080/api';

  loadAll(): Observable<DashboardBulkData> {
    return forkJoin({
      practitioners:      this.http.get<PractitionerRaw[]>(`${this.API}/practicantes`).pipe(catchError(() => of([]))),
      attendances:        this.http.get<AttendanceRaw[]>(`${this.API}/asistencias`).pipe(catchError(() => of([]))),
      evaluations:        this.http.get<EvaluationRaw[]>(`${this.API}/evaluaciones`).pipe(catchError(() => of([]))),
      periods:            this.http.get<PeriodRaw[]>(`${this.API}/periodos`).pipe(catchError(() => of([]))),
      holidays:           this.http.get<HolidayRaw[]>(`${this.API}/feriados`).pipe(catchError(() => of([]))),
      justifications:     this.http.get<JustificationRaw[]>(`${this.API}/justificaciones`).pipe(catchError(() => of([]))),
      schedules:          this.http.get<ScheduleRaw[]>(`${this.API}/horarios`).pipe(catchError(() => of([]))),
      scheduleExceptions: this.http.get<ScheduleExceptionRaw[]>(`${this.API}/horarios-excepciones`).pipe(catchError(() => of([])))
    });
  }
}