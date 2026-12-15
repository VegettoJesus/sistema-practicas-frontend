import { Injectable, computed, inject, signal } from '@angular/core';
import { CareersApiService } from './careers-api.service';
import { Career } from './career.model';
import { filterCareers } from '../util/career-filter.util';

@Injectable()  
export class CareersStore {
  private api = inject(CareersApiService);

  private readonly _list = signal<Career[]>([]);
  private readonly _loading = signal(false);
  private readonly _error = signal<string | null>(null);

  readonly careers = this._list.asReadonly();
  readonly loading = this._loading.asReadonly();
  readonly error = this._error.asReadonly();

  readonly search = signal('');
  readonly statusFilter = signal<string>('ALL');
  readonly currentPage = signal(1);
  readonly pageSize = signal(10);

  readonly filtered = computed(() =>
    filterCareers(this._list(), this.search(), this.statusFilter())
  );

  load(): void {
    this._loading.set(true);
    this._error.set(null);
    this.api.list().subscribe({
      next: data => {
        this._list.set(data);
        this._loading.set(false);
      },
      error: err => {
        console.error(err);
        this._error.set('No se pudieron cargar las carreras.');
        this._loading.set(false);
      }
    });
  }

  remove(id: string) { return this.api.remove(id); }

  markRemoved(id: string): void {
    this._list.update(list => list.filter(x => x.id !== id));
  }

  setSearch(v: string): void { this.search.set(v); this.currentPage.set(1); }
  setStatus(v: string): void { this.statusFilter.set(v); this.currentPage.set(1); }
  setPage(p: number): void { this.currentPage.set(p); }
  setPageSize(s: number): void { this.pageSize.set(s); this.currentPage.set(1); }
}