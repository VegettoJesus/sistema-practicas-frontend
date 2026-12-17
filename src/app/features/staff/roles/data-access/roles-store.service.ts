import { Injectable, computed, inject, signal } from '@angular/core';
import { httpResource } from '@angular/common/http';
import { environment } from '@env';
import { RolesApiService } from './roles-api.service';
import { Role, RoleDTO } from './role.model';
import { toRoleModel } from '../util/role.mapper';
import { filterRoles } from '../util/role-filter.util';

@Injectable()
export class RolesStore {
  private api = inject(RolesApiService);

  private readonly resource = httpResource<RoleDTO[]>(() => ({
    url: `${environment.apiUrl}/roles`
  }));

  readonly roles = computed<Role[]>(() => {
    if (!this.resource.hasValue()) return [];
    return this.resource.value().map(toRoleModel);
  });

  readonly loading = computed(() => this.resource.isLoading());

  readonly error = computed(() => {
    if (!this.resource.error()) return null;
    return this.resource.statusCode() === 403
      ? 'No tienes permisos para ver roles.'
      : 'No se pudieron cargar los roles.';
  });

  readonly search = signal('');
  readonly currentPage = signal(1);
  readonly pageSize = signal(10);

  readonly filtered = computed(() =>
    filterRoles(this.roles(), this.search())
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
  setPageEvent(e: { page: number; pageSize: number }): void {
    this.pageSize.set(e.pageSize);
    this.currentPage.set(e.page);
  }
  setPageSize(s: number): void { this.pageSize.set(s); this.currentPage.set(1); }
}