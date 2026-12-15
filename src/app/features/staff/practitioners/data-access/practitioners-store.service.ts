import { Injectable, computed, inject, signal } from '@angular/core';
import { PractitionersApiService } from './practitioners-api.service';
import { Practitioner } from './practitioner.model';
import { filterPractitioners } from '../util/practitioner-filter.util';

@Injectable()   
export class PractitionersStore {
  private api = inject(PractitionersApiService);

  private readonly _practitioners = signal<Practitioner[]>([]);
  private readonly _loading = signal(false);
  private readonly _error = signal<string | null>(null);

  readonly practitioners = this._practitioners.asReadonly();
  readonly loading = this._loading.asReadonly();
  readonly error = this._error.asReadonly();

  readonly search = signal('');
  readonly statusFilter = signal<string>('ALL');
  readonly currentPage = signal(1);
  readonly pageSize = signal(10);

  readonly filtered = computed(() =>
    filterPractitioners(this._practitioners(), this.search(), this.statusFilter())
  );

  readonly totalItems = computed(() => this.filtered().length);

  load(): void {
    this._loading.set(true);
    this._error.set(null);

    this.api.list().subscribe({
      next: data => {
        this._practitioners.set(data);
        this._loading.set(false);
      },
      error: err => {
        console.error(err);
        this._error.set('No se pudieron cargar los practicantes.');
        this._loading.set(false);
      }
    });
  }

  remove(id: string) {
    return this.api.remove(id);
  }

  markRemoved(id: string): void {
    this._practitioners.update(list => list.filter(x => x.id !== id));
  }

  setSearch(v: string): void { this.search.set(v); this.currentPage.set(1); }
  setStatus(v: string): void { this.statusFilter.set(v); this.currentPage.set(1); }
  setPage(p: number): void { this.currentPage.set(p); }
  setPageSize(s: number): void { this.pageSize.set(s); this.currentPage.set(1); }
}