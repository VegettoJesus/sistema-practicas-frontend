import { Injectable, computed, inject, signal } from '@angular/core';
import { UsersApiService } from './users-api.service';
import { User } from './user.model';
import { filterUsers } from '../util/user-filter.util';

@Injectable() 
export class UsersStore {
  private api = inject(UsersApiService);

  private readonly _users = signal<User[]>([]);
  private readonly _loading = signal(false);
  private readonly _error = signal<string | null>(null);

  readonly users = this._users.asReadonly();
  readonly loading = this._loading.asReadonly();
  readonly error = this._error.asReadonly();

  readonly search = signal('');
  readonly statusFilter = signal<'ALL' | 'ACTIVE' | 'INACTIVE'>('ALL');
  readonly currentPage = signal(1);
  readonly pageSize = signal(10);

  readonly filtered = computed(() =>
    filterUsers(this._users(), this.search(), this.statusFilter())
  );

  readonly totalItems = computed(() => this.filtered().length);

  load(): void {
    this._loading.set(true);
    this._error.set(null);

    this.api.list().subscribe({
      next: data => {
        this._users.set(data);
        this._loading.set(false);
      },
      error: err => {
        console.error(err);
        this._error.set(
          err?.status === 403
            ? 'No tienes permisos para ver usuarios (requiere rol ADMIN).'
            : 'No se pudieron cargar los usuarios.'
        );
        this._loading.set(false);
      }
    });
  }

  remove(id: string) {
    return this.api.remove(id);
  }

  markInactive(id: string): void {
    this._users.update(list =>
      list.map(x => (x.id === id ? { ...x, active: false } : x))
    );
  }

  setSearch(v: string): void { this.search.set(v); this.currentPage.set(1); }
  setStatus(v: 'ALL' | 'ACTIVE' | 'INACTIVE'): void { this.statusFilter.set(v); this.currentPage.set(1); }
  setPage(p: number): void { this.currentPage.set(p); }
  setPageSize(s: number): void { this.pageSize.set(s); this.currentPage.set(1); }
}