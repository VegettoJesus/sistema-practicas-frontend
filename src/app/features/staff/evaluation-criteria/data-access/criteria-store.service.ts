import { Injectable, computed, inject, signal } from '@angular/core';
import { forkJoin } from 'rxjs';
import { CriteriaApiService } from './criteria-api.service';
import { Criterion } from './criterion.model';
import { filterCriteria } from '../util/criterion-filter.util';
import { AreasApiService, Area } from '@staff/areas';

@Injectable()  
export class CriteriaStore {
  private criteriaApi = inject(CriteriaApiService);
  private areasApi = inject(AreasApiService);

  private readonly _criteria = signal<Criterion[]>([]);
  private readonly _areas = signal<Area[]>([]);
  private readonly _loading = signal(false);
  private readonly _error = signal<string | null>(null);

  readonly criteria = this._criteria.asReadonly();
  readonly areas = this._areas.asReadonly();
  readonly loading = this._loading.asReadonly();
  readonly error = this._error.asReadonly();

  readonly search = signal('');
  readonly areaFilter = signal<string>('ALL');
  readonly statusFilter = signal<string>('ALL');
  readonly currentPage = signal(1);
  readonly pageSize = signal(10);

  readonly weightSumByArea = computed(() => {
    const map = new Map<string | null, number>();
    for (const c of this._criteria()) {
      if (!c.active) continue;
      if (c.weight == null) continue;
      map.set(c.areaId, (map.get(c.areaId) ?? 0) + c.weight);
    }
    return map;
  });

  readonly filtered = computed(() =>
    filterCriteria(
      this._criteria(),
      this.search(),
      this.areaFilter(),
      this.statusFilter()
    )
  );

  readonly totalItems = computed(() => this.filtered().length);

  load(): void {
    this._loading.set(true);
    this._error.set(null);

    forkJoin({
      criteria: this.criteriaApi.list(),
      areas: this.areasApi.list()
    }).subscribe({
      next: ({ criteria, areas }) => {
        this._criteria.set(criteria);
        this._areas.set(areas);
        this._loading.set(false);
      },
      error: err => {
        console.error(err);
        this._error.set('No se pudieron cargar los criterios.');
        this._loading.set(false);
      }
    });
  }

  remove(id: string) {
    return this.criteriaApi.remove(id);
  }

  markInactive(id: string): void {
    this._criteria.update(list =>
      list.map(x => x.id === id ? { ...x, active: false } : x)
    );
  }

  setSearch(v: string): void { this.search.set(v); this.currentPage.set(1); }
  setAreaFilter(v: string): void { this.areaFilter.set(v); this.currentPage.set(1); }
  setStatusFilter(v: string): void { this.statusFilter.set(v); this.currentPage.set(1); }
  setPage(p: number): void { this.currentPage.set(p); }
  setPageSize(s: number): void { this.pageSize.set(s); this.currentPage.set(1); }
}