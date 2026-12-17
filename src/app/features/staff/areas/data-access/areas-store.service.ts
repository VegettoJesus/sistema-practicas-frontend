import { Injectable, computed, inject, signal } from '@angular/core';
import { httpResource } from '@angular/common/http';
import { environment } from '@env';
import { AreasApiService } from './areas-api.service';
import { Area, AreaDTO, AreaPayload } from './area.model';
import { toAreaModel } from '../util/area.mapper';
import { filterAreas } from '../util/area-filter.util';

@Injectable()
export class AreasStore {
  private api = inject(AreasApiService);

  private readonly resource = httpResource<AreaDTO[]>(() => ({
    url: `${environment.apiUrl}/areas`
  }));

  readonly search = signal('');
  readonly statusFilter = signal<'ALL' | 'ACTIVE' | 'INACTIVE'>('ALL');
  readonly currentPage = signal(1);
  readonly pageSize = signal(10);

  readonly areas = computed<Area[]>(() => {
    if (!this.resource.hasValue()) return [];
    return this.resource.value().map(toAreaModel);
  });

  readonly loading = computed(() => this.resource.isLoading());

  readonly error = computed(() => {
    if (!this.resource.error()) return null;
    return this.resource.statusCode() === 403
      ? 'No tienes permisos para ver áreas.'
      : 'No se pudieron cargar las áreas.';
  });

  async create(payload: AreaPayload): Promise<Area> {
    const created = await this.api.create(payload);
    this.resource.reload();
    return created;
  }

  async update(id: string, payload: AreaPayload): Promise<Area> {
    const updated = await this.api.update(id, payload);
    this.resource.reload();
    return updated;
  }

  readonly filtered = computed(() =>
    filterAreas(this.areas(), this.search(), this.statusFilter())
  );

  readonly totalItems = computed(() => this.filtered().length);

  reload(): void {
    this.resource.reload();
  }

  async disable(area: Area): Promise<void> {
    await this.api.remove(area.id);
    this.resource.reload();
  }

  setSearch(v: string): void { this.search.set(v); this.currentPage.set(1); }
  setStatus(v: 'ALL' | 'ACTIVE' | 'INACTIVE'): void { this.statusFilter.set(v); this.currentPage.set(1); }
  setPageEvent(e: { page: number; pageSize: number }): void {
    this.pageSize.set(e.pageSize);
    this.currentPage.set(e.page);
  }
  setPageSize(size: number): void { this.pageSize.set(size); this.currentPage.set(1); }
}