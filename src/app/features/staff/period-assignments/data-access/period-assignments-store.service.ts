import { httpResource } from '@angular/common/http';
import { ActivatedRouteSnapshot } from '@angular/router';
import { Injectable, computed, effect, inject, signal } from '@angular/core';
import { environment } from '@env';
import { PractitionerPeriodApiService } from './practitioner-period-api.service';
import { PractitionerPeriod, PractitionerPeriodDTO } from './practitioner-period.model';
import { toPractitionerPeriodModel } from '../util/practitioner-period.mapper';
import { NavigationEnd, Router } from '@angular/router';
import { filter, map, startWith } from 'rxjs/operators';
import { toSignal } from '@angular/core/rxjs-interop';
import { PeriodsApiService, Period } from '@staff/periods';
import { PractitionersApiService, Practitioner } from '@staff/practitioners';

@Injectable()
export class PeriodAssignmentsStore {
  private router = inject(Router);
  private assignmentApi = inject(PractitionerPeriodApiService);
  private periodsApi = inject(PeriodsApiService);
  private practitionersApi = inject(PractitionersApiService);

  private findPeriodId(route: ActivatedRouteSnapshot): string | null {
    const id = route.paramMap.get('id');
    if (id) return id;

    for (const child of route.children) {
      const childId = this.findPeriodId(child);
      if (childId) return childId;
    }
    return null;
  }

  readonly periodId = toSignal(
    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd),
      startWith(null),
      map(() => this.findPeriodId(
        this.router.routerState.snapshot.root
      ))
    ),
    { initialValue: null }
  );

  private readonly assignmentsResource =
  httpResource<PractitionerPeriodDTO[]>(() => {
    const id = this.periodId();

    if (!id) return undefined;

    return {
      url: `${environment.apiUrl}/practicante-periodos/periodo/${id}`
    };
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
    const assignments = this.assignments();
    const map = this.practitionersMap();

    const result = assignments.map(a => {
      const practitioner = map.get(a.practitionerId);

      return {
        assignment: a,
        practitioner
      };
    });

    return result.filter(x => !!x.practitioner);
  });

  readonly availablePractitioners = computed(() => {
    const assignedIds = new Set(
      this.assignments().map(a => a.practitionerId)
    );

    return this._practitioners().filter(
      p => !assignedIds.has(p.id)
    );
  });

  constructor() {
    effect(() => {
      const id = this.periodId();
      if (id) {
        this.loadStatic(id);
      }
    });
  }

  private async loadStatic(id: string): Promise<void> {
    if (!id) {
      this._staticError.set('No se encontró el ID del período.');
      return;
    }

    this._loadingStatic.set(true);
    this._staticError.set(null);
    this._period.set(null);
    this._practitioners.set([]);

    try {
      const period = await this.periodsApi.getById(id);
      const practitioners = await this.practitionersApi.list();
      this._period.set(period);
      this._practitioners.set(practitioners);

    } catch (err) {
      this._staticError.set('No se pudieron cargar los datos.');
    } finally {
      this._loadingStatic.set(false);
    }
  }

  setSelectedPractitioner(id: string): void {
    this._selectedPractitionerId.set(id);
  }

  async assign(practitionerId: string): Promise<void> {
    const id = this.periodId();

    if (!id) {
      throw new Error('No se encontró el ID del período.');
    }

    await this.assignmentApi.assign(practitionerId, id);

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