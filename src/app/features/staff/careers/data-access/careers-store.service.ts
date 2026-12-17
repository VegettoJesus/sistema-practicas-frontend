import { Injectable, computed, inject, signal } from '@angular/core';
import { httpResource } from '@angular/common/http';

import { environment } from '@env';
import { CareersApiService } from './careers-api.service';
import { Career, CareerDTO, CareerPayload } from './career.model';
import { toCareerModel } from '../util/career.mapper';
import { filterCareers } from '../util/career-filter.util';

@Injectable()
export class CareersStore {
  private api = inject(CareersApiService);

  private readonly resource = httpResource<CareerDTO[]>(() => ({
    url: `${environment.apiUrl}/carreras`
  }));

  readonly search = signal('');
  readonly statusFilter = signal<string>('ALL');
  readonly currentPage = signal(1);
  readonly pageSize = signal(10);

  readonly careers = computed<Career[]>(() => {
    if (!this.resource.hasValue()) return [];
    return this.resource.value().map(toCareerModel);
  });

  readonly loading = computed(() => this.resource.isLoading());

  readonly error = computed(() => {
    if (!this.resource.error()) return null;
    return this.resource.statusCode() === 403
      ? 'No tienes permisos para ver las carreras.'
      : 'No se pudieron cargar las carreras.';
  });

  readonly filtered = computed(() =>
    filterCareers(this.careers(), this.search(), this.statusFilter())
  );

  readonly totalItems = computed(() => this.filtered().length);

  reload(): void {
    this.resource.reload();
  }

  async create(payload: CareerPayload): Promise<Career> {
    const created = await this.api.create(payload);
    this.resource.reload();
    return created;
  }

  async update(id: string, payload: CareerPayload): Promise<Career> {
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
  setPageEvent(e: { page: number; pageSize: number }): void {
    this.pageSize.set(e.pageSize);
    this.currentPage.set(e.page);
  }
  setPageSize(s: number): void { this.pageSize.set(s); this.currentPage.set(1); }
}