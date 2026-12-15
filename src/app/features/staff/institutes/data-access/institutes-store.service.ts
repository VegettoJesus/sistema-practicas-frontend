import { Injectable, computed, inject, signal } from '@angular/core';
import { InstitutesApiService } from './institutes-api.service';
import { Institute } from './institute.model';
import { filterInstitutes } from '../util/institute-filter.util';

@Injectable()   
export class InstitutesStore {
  private api = inject(InstitutesApiService);

  private readonly _list = signal<Institute[]>([]);
  private readonly _loading = signal(false);
  private readonly _error = signal<string | null>(null);

  readonly institutes = this._list.asReadonly();
  readonly loading = this._loading.asReadonly();
  readonly error = this._error.asReadonly();

  readonly search = signal('');
  readonly statusFilter = signal<string>('ALL');
  readonly currentPage = signal(1);
  readonly pageSize = signal(10);

  readonly filtered = computed(() =>
    filterInstitutes(this._list(), this.search(), this.statusFilter())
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
        this._error.set('No se pudieron cargar los institutos.');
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