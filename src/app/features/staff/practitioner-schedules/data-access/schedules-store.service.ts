import { Injectable, computed, inject, signal } from '@angular/core';
import { httpResource } from '@angular/common/http';
import { ActivatedRoute, Router } from '@angular/router';
import { environment } from '@env';
import { paginate } from '@shared/util';

import { SchedulesApiService } from './schedules-api.service';
import { ScheduleExceptionsApiService } from './schedule-exceptions-api.service';
import {
  Schedule, ScheduleDTO, SchedulePayload,
  ScheduleException, ScheduleExceptionDTO, ScheduleExceptionPayload
} from './schedule.model';
import { toScheduleModel, toScheduleExceptionModel } from '../util';
import { sortSchedules, sortExceptions } from '../util/schedule-sort.util';
import { PractitionersApiService } from '@staff/practitioners';

@Injectable()
export class SchedulesStore {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private schedulesApi = inject(SchedulesApiService);
  private exceptionsApi = inject(ScheduleExceptionsApiService);
  private practitionersApi = inject(PractitionersApiService);

  private resolvePractitionerId(): string | null {
    let r: ActivatedRoute | null = this.route;
    while (r) {
      const id = r.snapshot.paramMap.get('id');
      if (id) return id;
      r = r.parent;
    }

    const tree = this.router.parseUrl(this.router.url);
    const segments = tree.root.children['primary']?.segments ?? [];

    const idx = segments.findIndex(s => s.path === 'practitioners');
    if (idx >= 0 && segments[idx + 1]) {
      return decodeURIComponent(segments[idx + 1].path);
    }

    return null;
  }

  readonly practitionerId = this.resolvePractitionerId();

  private readonly _practitionerName = signal('');
  private readonly _practitionerLoading = signal(false);

  private readonly schedulesResource = httpResource<ScheduleDTO[]>(() => {
    const id = this.practitionerId;
    return id ? { url: `${environment.apiUrl}/horarios/practicante/${id}` } : undefined;
  });

  private readonly exceptionsResource = httpResource<ScheduleExceptionDTO[]>(() => {
    const id = this.practitionerId;
    return id ? { url: `${environment.apiUrl}/horarios-excepciones/practicante/${id}` } : undefined;
  });

  readonly pageSize = signal(10);
  readonly schedulePage = signal(1);
  readonly exceptionPage = signal(1);

  readonly practitionerName = this._practitionerName.asReadonly();

  readonly schedules = computed<Schedule[]>(() => {
    if (!this.schedulesResource.hasValue()) return [];
    return this.schedulesResource.value().map(toScheduleModel);
  });

  readonly exceptions = computed<ScheduleException[]>(() => {
    if (!this.exceptionsResource.hasValue()) return [];
    return this.exceptionsResource.value().map(toScheduleExceptionModel);
  });

  readonly loading = computed(() =>
    this._practitionerLoading() ||
    this.schedulesResource.isLoading() ||
    this.exceptionsResource.isLoading()
  );

  readonly error = computed(() => {
    const hasError = this.schedulesResource.error() || this.exceptionsResource.error();
    if (!hasError) return null;

    const status = this.schedulesResource.statusCode() || this.exceptionsResource.statusCode();
    if (status === 403) return 'No tienes permisos para ver estos horarios.';
    return 'No se pudieron cargar los horarios.';
  });

  readonly schedulesSorted = computed(() => sortSchedules(this.schedules()));
  readonly exceptionsSorted = computed(() => sortExceptions(this.exceptions()));

  readonly paginatedSchedules = computed(() =>
    paginate(this.schedulesSorted(), this.schedulePage(), this.pageSize())
  );

  readonly paginatedExceptions = computed(() =>
    paginate(this.exceptionsSorted(), this.exceptionPage(), this.pageSize())
  );

  async loadPractitioner(): Promise<void> {
    if (!this.practitionerId) return;
    this._practitionerLoading.set(true);
    try {
      const practitioner: any = await this.practitionersApi.getById(this.practitionerId);
      this._practitionerName.set(practitioner?.nombreCompleto ?? 'Practicante');
    } catch (err) {
      console.error('Error cargando practicante:', err);
      this._practitionerName.set('Practicante');
    } finally {
      this._practitionerLoading.set(false);
    }
  }

  reload(): void {
    this.schedulesResource.reload();
    this.exceptionsResource.reload();
  }

  async saveSchedule(payload: SchedulePayload, editingId: string | null): Promise<Schedule> {
    const saved = editingId
      ? await this.schedulesApi.update(editingId, payload)
      : await this.schedulesApi.create(payload);
    this.schedulesResource.reload();
    return saved;
  }

  async removeSchedule(id: string): Promise<void> {
    await this.schedulesApi.remove(id);
    this.schedulesResource.reload();
  }

  async saveException(payload: ScheduleExceptionPayload, editingId: string | null): Promise<ScheduleException> {
    const saved = editingId
      ? await this.exceptionsApi.update(editingId, payload)
      : await this.exceptionsApi.create(payload);
    this.exceptionsResource.reload();
    return saved;
  }

  async removeException(id: string): Promise<void> {
    await this.exceptionsApi.remove(id);
    this.exceptionsResource.reload();
  }

  setSchedulePageEvent(e: { page: number; pageSize: number }): void {
    this.pageSize.set(e.pageSize);
    this.schedulePage.set(e.page);
  }

  setExceptionPageEvent(e: { page: number; pageSize: number }): void {
    this.pageSize.set(e.pageSize);
    this.exceptionPage.set(e.page);
  }
}