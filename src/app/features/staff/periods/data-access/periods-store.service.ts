import { Injectable, computed, inject, signal } from '@angular/core';
import { PeriodsApiService } from './periods-api.service';
import { Period } from './period.model';
import { filterPeriods } from '../util/period-filter.util';

@Injectable()
export class PeriodsStore {
  private api = inject(PeriodsApiService);

  private readonly _list = signal<Period[]>([]);
  private readonly _loading = signal(false);
  private readonly _error = signal<string | null>(null);

  readonly periods = this._list.asReadonly();
  readonly loading = this._loading.asReadonly();
  readonly error = this._error.asReadonly();

  readonly search = signal('');
  readonly statusFilter = signal<string>('ALL');
  readonly typeFilter = signal<string>('ALL');
  readonly currentPage = signal(1);
  readonly pageSize = signal(10);

  readonly filtered = computed(() =>
    filterPeriods(this._list(), this.search(), this.statusFilter(), this.typeFilter())
  );

  load(): void {
    this._loading.set(true);
    this._error.set(null);
    this.api.list().subscribe({
      next: data => { this._list.set(data); this._loading.set(false); },
      error: err => {
        console.error(err);
        this._error.set(
          err?.status === 403
            ? 'No tienes permisos para ver los periodos.'
            : 'No se pudieron cargar los periodos.'
        );
        this._loading.set(false);
      }
    });
  }

  remove(id: string) { return this.api.remove(id); }

  markInactive(id: string): void {
    this._list.update(list =>
      list.map(x => x.id === id ? { ...x, active: false } : x)
    );
  }

  setSearch(v: string): void { this.search.set(v); this.currentPage.set(1); }
  setStatus(v: string): void { this.statusFilter.set(v); this.currentPage.set(1); }
  setType(v: string): void { this.typeFilter.set(v); this.currentPage.set(1); }
  setPage(p: number): void { this.currentPage.set(p); }
  setPageSize(s: number): void { this.pageSize.set(s); this.currentPage.set(1); }
}