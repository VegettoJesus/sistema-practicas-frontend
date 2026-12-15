import { Injectable, computed, inject, signal } from '@angular/core';
import { AreasApiService } from './areas-api.service';
import { Area, AreaPayload } from './area.model';
import { filterAreas } from '../util/area-filter.util';

@Injectable()   
export class AreasStore {
  private api = inject(AreasApiService);

  private readonly _areas = signal<Area[]>([]);
  private readonly _loading = signal(false);
  private readonly _error = signal<string | null>(null);

  readonly areas = this._areas.asReadonly();
  readonly loading = this._loading.asReadonly();
  readonly error = this._error.asReadonly();
  readonly search = signal('');
  readonly statusFilter = signal<'ALL' | 'ACTIVE' | 'INACTIVE'>('ALL');
  readonly currentPage = signal(1);
  readonly pageSize = signal(10);

  readonly filtered = computed(() =>
    filterAreas(this._areas(), this.search(), this.statusFilter())
  );

  readonly totalItems = computed(() => this.filtered().length);

  load(): void {
    this._loading.set(true);
    this._error.set(null);
    this.api.list().subscribe({
      next: data => {
        this._areas.set(data);
        this._loading.set(false);
      },
      error: err => {
        this._error.set(
          err?.status === 403
            ? 'No tienes permisos para ver áreas.'
            : 'No se pudieron cargar las áreas.'
        );
        this._loading.set(false);
      }
    });
  }

  create(payload: AreaPayload) {
    return this.api.create(payload);
  }

  update(id: string, payload: AreaPayload) {
    return this.api.update(id, payload);
  }

  disable(area: Area) {
    return this.api.remove(area.id);
  }

  markInactive(id: string): void {
    this._areas.update(list =>
      list.map(x => (x.id === id ? { ...x, active: false } : x))
    );
  }

  setSearch(v: string): void { this.search.set(v); this.currentPage.set(1); }
  setStatus(v: 'ALL' | 'ACTIVE' | 'INACTIVE'): void { this.statusFilter.set(v); this.currentPage.set(1); }
  setPage(page: number): void { this.currentPage.set(page); }
  setPageSize(size: number): void { this.pageSize.set(size); this.currentPage.set(1); }
}