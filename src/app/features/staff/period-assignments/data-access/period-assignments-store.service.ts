import { Injectable, computed, inject, signal } from '@angular/core';
import { httpResource } from '@angular/common/http';
import { ActivatedRoute } from '@angular/router';
import { firstValueFrom } from 'rxjs';

import { environment } from '@env';
import { PractitionerPeriodApiService } from './practitioner-period-api.service';
import { PractitionerPeriod, PractitionerPeriodDTO } from './practitioner-period.model';
import { toPractitionerPeriodModel } from '../util/practitioner-period.mapper';

import { PeriodsApiService, Period } from '@staff/periods';
import { PractitionersApiService, Practitioner } from '@staff/practitioners';

@Injectable()
export class PeriodAssignmentsStore {
  private route = inject(ActivatedRoute);
  private assignmentApi = inject(PractitionerPeriodApiService);
  private periodsApi = inject(PeriodsApiService);
  private practitionersApi = inject(PractitionersApiService);

  readonly periodId = this.route.snapshot.paramMap.get('id');

  private readonly assignmentsResource = httpResource<PractitionerPeriodDTO[]>(() => {
    if (!this.periodId) return undefined;
    return { url: `${environment.apiUrl}/practicante-periodos/periodo/${this.periodId}` };
  });

  private readonly _period = signal<Period | null>(null);
  private readonly _practitioners = signal<Practitioner[]>([]);
  private readonly _selectedPractitionerId = signal<string>('');
  private readonly _loadingStatic = signal(false);
  private readonly _staticError = signal<string | null>(null);

  readonly period = this._period.asReadonly();
  readonly practitioners = this._practitioners.asReadonly();
  readonly selectedPractitionerId = this._selectedPractitionerId.asReadonly();

  readonly assignments = computed<PractitionerPeriod[]>(() => {
    if (!this.assignmentsResource.hasValue()) return [];
    return this.assignmentsResource.value().map(toPractitionerPeriodModel);
  });

  readonly loading = computed(() =>
    this.assignmentsResource.isLoading() || this._loadingStatic()
  );

  readonly error = computed(() => {
    if (this._staticError()) return this._staticError();
    if (this.assignmentsResource.error()) {
      return this.assignmentsResource.statusCode() === 403
        ? 'No tienes permisos para ver las asignaciones.'
        : 'No se pudieron cargar las asignaciones.';
    }
    return null;
  });

  private practitionersMap = computed(() => {
    const map = new Map<string, Practitioner>();
    this._practitioners().forEach(p => map.set(p.id, p));
    return map;
  });

  readonly assignedPractitioners = computed(() => {
    const map = this.practitionersMap();
    return this.assignments()
      .map(a => ({ assignment: a, practitioner: map.get(a.practitionerId) }))
      .filter(x => !!x.practitioner);
  });

  readonly availablePractitioners = computed(() => {
    const assignedIds = new Set(this.assignments().map(a => a.practitionerId));
    return this._practitioners().filter(p => !assignedIds.has(p.id));
  });

  constructor() {
    this.loadStatic();
  }

  private async loadStatic(): Promise<void> {
    if (!this.periodId) return;
    this._loadingStatic.set(true);
    this._staticError.set(null);

    try {
      const [period, practitioners] = await Promise.all([
        this.periodsApi.getById(this.periodId),
        this.practitionersApi.list()
      ]);
      this._period.set(period);
      this._practitioners.set(practitioners);
    } catch (err) {
      console.error('Error cargando datos estáticos:', err);
      this._staticError.set('No se pudieron cargar los datos.');
    } finally {
      this._loadingStatic.set(false);
    }
  }

  setSelectedPractitioner(id: string): void {
    this._selectedPractitionerId.set(id);
  }

  async assign(practitionerId: string): Promise<void> {
    await this.assignmentApi.assign(practitionerId, this.periodId!);
    this.assignmentsResource.reload();
    this._selectedPractitionerId.set('');
  }

  async unassign(id: string): Promise<void> {
    await this.assignmentApi.unassign(id);
    this.assignmentsResource.reload();
  }

  practitionerById(id: string): Practitioner | undefined {
    return this.practitionersMap().get(id);
  }
}