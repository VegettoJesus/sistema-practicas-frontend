import { Injectable, computed, inject, signal } from '@angular/core';
import { httpResource } from '@angular/common/http';

import { environment } from '@env';
import { PeriodsApiService } from './periods-api.service';
import { Period, PeriodDTO, PeriodPayload } from './period.model';
import { toPeriodModel } from '../util/period.mapper';
import { filterPeriods } from '../util/period-filter.util';

@Injectable()
export class PeriodsStore {
  private api = inject(PeriodsApiService);

  private readonly resource = httpResource<PeriodDTO[]>(() => ({
    url: `${environment.apiUrl}/periodos`
  }));

  readonly search = signal('');
  readonly statusFilter = signal<string>('ALL');
  readonly typeFilter = signal<string>('ALL');
  readonly currentPage = signal(1);
  readonly pageSize = signal(10);

  readonly periods = computed<Period[]>(() => {
    if (!this.resource.hasValue()) return [];
    return this.resource.value().map(toPeriodModel);
  });

  readonly loading = computed(() => this.resource.isLoading());

  readonly error = computed(() => {
    if (!this.resource.error()) return null;
    return this.resource.statusCode() === 403
      ? 'No tienes permisos para ver los periodos.'
      : 'No se pudieron cargar los periodos.';
  });

  readonly filtered = computed(() =>
    filterPeriods(this.periods(), this.search(), this.statusFilter(), this.typeFilter())
  );

  readonly totalItems = computed(() => this.filtered().length);

  reload(): void {
    this.resource.reload();
  }

  async create(payload: PeriodPayload): Promise<Period> {
    const created = await this.api.create(payload);
    this.resource.reload();
    return created;
  }

  async update(id: string, payload: PeriodPayload): Promise<Period> {
    const updated = await this.api.update(id, payload);
    this.resource.reload();
    return updated;
  }

  async remove(id: string): Promise<void> {
    await this.api.remove(id);
    this.resource.reload();
  }

  setSearch(v: string): void { this.search.set(v); this.currentPage.set(1); }
  setStatus(v: string): void { this.statusFilter.set(v); this.currentPage.set(1); }
  setType(v: string): void { this.typeFilter.set(v); this.currentPage.set(1); }
  setPageEvent(e: { page: number; pageSize: number }): void {
    this.pageSize.set(e.pageSize);
    this.currentPage.set(e.page);
  }
  setPageSize(s: number): void { this.pageSize.set(s); this.currentPage.set(1); }
}