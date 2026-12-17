import { Injectable, computed, inject, signal } from '@angular/core';
import { httpResource } from '@angular/common/http';
import { environment } from '@env';
import { UsersApiService } from './users-api.service';
import { User, UserDTO } from './user.model';
import { toUserModel } from '../util/user.mapper';
import { filterUsers } from '../util/user-filter.util';

@Injectable()
export class UsersStore {
  private api = inject(UsersApiService);

  private readonly resource = httpResource<UserDTO[]>(() => ({
    url: `${environment.apiUrl}/usuarios`
  }));

  readonly users = computed<User[]>(() => {
    if (!this.resource.hasValue()) return [];
    return this.resource.value().map(toUserModel);
  });

  readonly loading = computed(() => this.resource.isLoading());

  readonly error = computed(() => {
    if (!this.resource.error()) return null;
    return this.resource.statusCode() === 403
      ? 'No tienes permisos para ver usuarios (requiere rol ADMIN).'
      : 'No se pudieron cargar los usuarios.';
  });

  readonly search = signal('');
  readonly statusFilter = signal<'ALL' | 'ACTIVE' | 'INACTIVE'>('ALL');
  readonly currentPage = signal(1);
  readonly pageSize = signal(10);

  readonly filtered = computed(() =>
    filterUsers(this.users(), this.search(), this.statusFilter())
  );

  readonly totalItems = computed(() => this.filtered().length);

  reload(): void {
    this.resource.reload();
  }

  async remove(id: string): Promise<void> {
    await this.api.remove(id);
    this.resource.reload();
  }

  setSearch(v: string): void { this.search.set(v); this.currentPage.set(1); }
  setStatus(v: 'ALL' | 'ACTIVE' | 'INACTIVE'): void {
    this.statusFilter.set(v);
    this.currentPage.set(1);
  }
  setPageEvent(e: { page: number; pageSize: number }): void {
    this.pageSize.set(e.pageSize);
    this.currentPage.set(e.page);
  }
  setPageSize(s: number): void { this.pageSize.set(s); this.currentPage.set(1); }
}