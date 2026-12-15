import { Injectable, computed, inject, signal } from '@angular/core';
import { RolesApiService } from './roles-api.service';
import { Role } from './role.model';
import { filterRoles } from '../util/role-filter.util';

@Injectable()
export class RolesStore {
  private api = inject(RolesApiService);

  private readonly _list = signal<Role[]>([]);
  private readonly _loading = signal(false);
  private readonly _error = signal<string | null>(null);

  readonly roles = this._list.asReadonly();
  readonly loading = this._loading.asReadonly();
  readonly error = this._error.asReadonly();

  readonly search = signal('');
  readonly currentPage = signal(1);
  readonly pageSize = signal(10);

  readonly filtered = computed(() =>
    filterRoles(this._list(), this.search())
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
            ? 'No tienes permisos para ver roles.'
            : 'No se pudieron cargar los roles.'
        );
        this._loading.set(false);
      }
    });
  }

  remove(id: string) { return this.api.remove(id); }

  markRemoved(id: string): void {
    this._list.update(list => list.filter(x => x.id !== id));
  }

  setSearch(v: string): void { this.search.set(v); this.currentPage.set(1); }
  setPage(p: number): void { this.currentPage.set(p); }
  setPageSize(s: number): void { this.pageSize.set(s); this.currentPage.set(1); }
}