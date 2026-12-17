import { Injectable, computed, inject, signal } from '@angular/core';
import { httpResource } from '@angular/common/http';

import { environment } from '@env';
import { InstitutesApiService } from './institutes-api.service';
import { Institute, InstituteDTO, InstitutePayload } from './institute.model';
import { toInstituteModel } from '../util/institute.mapper';
import { filterInstitutes } from '../util/institute-filter.util';

@Injectable()
export class InstitutesStore {
  private api = inject(InstitutesApiService);

  private readonly resource = httpResource<InstituteDTO[]>(() => ({
    url: `${environment.apiUrl}/institutos`
  }));

  readonly search = signal('');
  readonly statusFilter = signal<string>('ALL');
  readonly currentPage = signal(1);
  readonly pageSize = signal(10);

  readonly institutes = computed<Institute[]>(() => {
    if (!this.resource.hasValue()) return [];
    return this.resource.value().map(toInstituteModel);
  });

  readonly loading = computed(() => this.resource.isLoading());

  readonly error = computed(() => {
    if (!this.resource.error()) return null;
    return this.resource.statusCode() === 403
      ? 'No tienes permisos para ver institutos.'
      : 'No se pudieron cargar los institutos.';
  });

  readonly filtered = computed(() =>
    filterInstitutes(this.institutes(), this.search(), this.statusFilter())
  );

  readonly totalItems = computed(() => this.filtered().length);

  reload(): void {
    this.resource.reload();
  }

  async create(payload: InstitutePayload): Promise<Institute> {
    const created = await this.api.create(payload);
    this.resource.reload();
    return created;
  }

  async update(id: string, payload: InstitutePayload): Promise<Institute> {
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