import { Injectable, computed, inject, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { forkJoin } from 'rxjs';

import { SchedulesApiService } from './schedules-api.service';
import { ScheduleExceptionsApiService } from './schedule-exceptions-api.service';
import { Schedule, ScheduleException } from './schedule.model';
import { sortSchedules, sortExceptions } from '../util/schedule-sort.util';
import { PractitionersApiService } from '@staff/practitioners';

@Injectable()
export class SchedulesStore {
  private route = inject(ActivatedRoute);
  private schedulesApi = inject(SchedulesApiService);
  private exceptionsApi = inject(ScheduleExceptionsApiService);
  private practitionersApi = inject(PractitionersApiService);

  readonly practitionerId = this.route.snapshot.paramMap.get('id');

  private readonly _practitionerName = signal('');
  private readonly _schedules = signal<Schedule[]>([]);
  private readonly _exceptions = signal<ScheduleException[]>([]);
  private readonly _loading = signal(false);
  private readonly _error = signal<string | null>(null);

  readonly practitionerName = this._practitionerName.asReadonly();
  readonly schedules = this._schedules.asReadonly();
  readonly exceptions = this._exceptions.asReadonly();
  readonly loading = this._loading.asReadonly();
  readonly error = this._error.asReadonly();

  readonly schedulesSorted = computed(() => sortSchedules(this._schedules()));
  readonly exceptionsSorted = computed(() => sortExceptions(this._exceptions()));

  loadAll(): void {
    if (!this.practitionerId) return;
    this._loading.set(true);
    this._error.set(null);

    forkJoin({
      practitioner: this.practitionersApi.getById(this.practitionerId),
      schedules: this.schedulesApi.listByPractitioner(this.practitionerId),
      exceptions: this.exceptionsApi.listByPractitioner(this.practitionerId)
    }).subscribe({
      next: ({ practitioner, schedules, exceptions }) => {
        this._practitionerName.set(practitioner.nombreCompleto ?? 'Practicante');
        this._schedules.set(schedules);
        this._exceptions.set(exceptions);
        this._loading.set(false);
      },
      error: err => {
        console.error(err);
        this._error.set('No se pudieron cargar los horarios.');
        this._loading.set(false);
      }
    });
  }

  saveSchedule(payload: any, editingId: string | null) {
    return editingId
      ? this.schedulesApi.update(editingId, payload)
      : this.schedulesApi.create(payload);
  }

  removeSchedule(id: string) {
    return this.schedulesApi.remove(id);
  }

  markScheduleRemoved(id: string): void {
    this._schedules.update(list => list.filter(x => x.id !== id));
  }

  saveException(payload: any, editingId: string | null) {
    return editingId
      ? this.exceptionsApi.update(editingId, payload)
      : this.exceptionsApi.create(payload);
  }

  removeException(id: string) {
    return this.exceptionsApi.remove(id);
  }

  markExceptionRemoved(id: string): void {
    this._exceptions.update(list => list.filter(x => x.id !== id));
  }
}