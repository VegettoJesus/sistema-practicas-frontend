import { Injectable, computed, inject, signal } from '@angular/core';
import { httpResource } from '@angular/common/http';

import { environment } from '@env';
import { CriteriaApiService } from './criteria-api.service';
import { Criterion, CriterionDTO, CriterionPayload } from './criterion.model';
import { toCriterionModel } from '../util/criterion.mapper';
import { filterCriteria } from '../util/criterion-filter.util';
import { AreasApiService, Area } from '@staff/areas';

@Injectable()
export class CriteriaStore {
  private criteriaApi = inject(CriteriaApiService);
  private areasApi = inject(AreasApiService);

  private readonly criteriaResource = httpResource<CriterionDTO[]>(() => ({
    url: `${environment.apiUrl}/criterios-evaluacion`
  }));

  private readonly _areas = signal<Area[]>([]);
  readonly areas = this._areas.asReadonly();

  readonly search = signal('');
  readonly areaFilter = signal<string>('ALL');
  readonly statusFilter = signal<string>('ALL');
  readonly currentPage = signal(1);
  readonly pageSize = signal(10);

  readonly criteria = computed<Criterion[]>(() => {
    if (!this.criteriaResource.hasValue()) return [];
    return this.criteriaResource.value().map(toCriterionModel);
  });

  readonly loading = computed(() =>
    this.criteriaResource.isLoading() || this._areas().length === 0 && !this.criteriaResource.hasValue() === false
  );

  readonly error = computed(() => {
    if (!this.criteriaResource.error()) return null;
    return this.criteriaResource.statusCode() === 403
      ? 'No tienes permisos para ver los criterios.'
      : 'No se pudieron cargar los criterios.';
  });

  readonly weightSumByArea = computed(() => {
    const map = new Map<string | null, number>();
    for (const c of this.criteria()) {
      if (!c.active) continue;
      if (c.weight == null) continue;
      map.set(c.areaId, (map.get(c.areaId) ?? 0) + c.weight);
    }
    return map;
  });

  readonly filtered = computed(() =>
    filterCriteria(
      this.criteria(),
      this.search(),
      this.areaFilter(),
      this.statusFilter()
    )
  );

  readonly totalItems = computed(() => this.filtered().length);

  constructor() {
    this.loadAreas();
  }

  private async loadAreas(): Promise<void> {
    try {
      const areas = await this.areasApi.list();
      this._areas.set(areas);
    } catch (err) {
      console.error('Error cargando áreas:', err);
    }
  }

  reload(): void {
    this.criteriaResource.reload();
    this.loadAreas();
  }

  async create(payload: CriterionPayload): Promise<Criterion> {
    const created = await this.criteriaApi.create(payload);
    this.criteriaResource.reload();
    return created;
  }

  async update(id: string, payload: CriterionPayload): Promise<Criterion> {
    const updated = await this.criteriaApi.update(id, payload);
    this.criteriaResource.reload();
    return updated;
  }

  async remove(id: string): Promise<void> {
    await this.criteriaApi.remove(id);
    this.criteriaResource.reload();
  }

  setSearch(v: string): void { this.search.set(v); this.currentPage.set(1); }
  setAreaFilter(v: string): void { this.areaFilter.set(v); this.currentPage.set(1); }
  setStatusFilter(v: string): void { this.statusFilter.set(v); this.currentPage.set(1); }
  setPageEvent(e: { page: number; pageSize: number }): void {
    this.pageSize.set(e.pageSize);
    this.currentPage.set(e.page);
  }
  setPageSize(s: number): void { this.pageSize.set(s); this.currentPage.set(1); }
}