import { Injectable, computed, inject, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { forkJoin } from 'rxjs';

import { PractitionerPeriodApiService } from './practitioner-period-api.service';
import { PractitionerPeriod } from './practitioner-period.model';

import { PeriodsApiService, Period } from '@staff/periods';
import { PractitionersApiService, Practitioner } from '@staff/practitioners';

@Injectable()
export class PeriodAssignmentsStore {
  private route = inject(ActivatedRoute);
  private assignmentApi = inject(PractitionerPeriodApiService);
  private periodsApi = inject(PeriodsApiService);
  private practitionersApi = inject(PractitionersApiService);

  readonly periodId = this.route.snapshot.paramMap.get('id');

  private readonly _period = signal<Period | null>(null);
  private readonly _practitioners = signal<Practitioner[]>([]);
  private readonly _assignments = signal<PractitionerPeriod[]>([]);
  private readonly _loading = signal(false);
  private readonly _error = signal<string | null>(null);
  private readonly _selectedPractitionerId = signal<string>('');

  readonly period = this._period.asReadonly();
  readonly practitioners = this._practitioners.asReadonly();
  readonly assignments = this._assignments.asReadonly();
  readonly loading = this._loading.asReadonly();
  readonly error = this._error.asReadonly();
  readonly selectedPractitionerId = this._selectedPractitionerId.asReadonly();

  private practitionersMap = computed(() => {
    const map = new Map<string, Practitioner>();
    this._practitioners().forEach(p => map.set(p.id, p));
    return map;
  });

  readonly assignedPractitioners = computed(() => {
    const map = this.practitionersMap();
    return this._assignments()
      .map(a => ({ assignment: a, practitioner: map.get(a.practitionerId) }))
      .filter(x => !!x.practitioner);
  });

  readonly availablePractitioners = computed(() => {
    const assignedIds = new Set(this._assignments().map(a => a.practitionerId));
    return this._practitioners().filter(p => !assignedIds.has(p.id));
  });

  load(): void {
    if (!this.periodId) return;
    this._loading.set(true);
    this._error.set(null);

    forkJoin({
      period: this.periodsApi.getById(this.periodId),
      practitioners: this.practitionersApi.list(),
      assignments: this.assignmentApi.listByPeriod(this.periodId)
    }).subscribe({
      next: ({ period, practitioners, assignments }) => {
        this._period.set(period);
        this._practitioners.set(practitioners);
        this._assignments.set(assignments);
        this._loading.set(false);
      },
      error: err => {
        console.error(err);
        this._error.set('No se pudieron cargar los datos.');
        this._loading.set(false);
      }
    });
  }

  setSelectedPractitioner(id: string): void {
    this._selectedPractitionerId.set(id);
  }

  assign(practitionerId: string) {
    return this.assignmentApi.assign(practitionerId, this.periodId!);
  }

  addAssignment(a: PractitionerPeriod): void {
    this._assignments.update(list => [...list, a]);
    this._selectedPractitionerId.set('');
  }

  unassign(id: string) {
    return this.assignmentApi.unassign(id);
  }

  markUnassigned(id: string): void {
    this._assignments.update(list => list.filter(x => x.id !== id));
  }

  practitionerById(id: string): Practitioner | undefined {
    return this.practitionersMap().get(id);
  }
}