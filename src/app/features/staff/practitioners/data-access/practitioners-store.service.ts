import { Injectable, computed, inject, signal } from '@angular/core';
import { httpResource } from '@angular/common/http';
import { environment } from '@env';
import { PractitionersApiService } from './practitioners-api.service';
import { Practitioner } from './practitioner.model';
import { filterPractitioners } from '../util/practitioner-filter.util';

@Injectable()
export class PractitionersStore {
  private api = inject(PractitionersApiService);

  private readonly resource = httpResource<Practitioner[]>(() => ({
    url: `${environment.apiUrl}/practicantes`
  }));

  readonly practitioners = computed<Practitioner[]>(() =>
    this.resource.hasValue() ? this.resource.value() : []
  );

  readonly loading = computed(() => this.resource.isLoading());

  readonly error = computed(() => {
    if (!this.resource.error()) return null;
    return this.resource.statusCode() === 403
      ? 'No tienes permisos para ver practicantes.'
      : 'No se pudieron cargar los practicantes.';
  });

  readonly search = signal('');
  readonly statusFilter = signal<string>('ALL');
  readonly currentPage = signal(1);
  readonly pageSize = signal(10);

  readonly filtered = computed(() =>
    filterPractitioners(this.practitioners(), this.search(), this.statusFilter())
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
  setStatus(v: string): void { this.statusFilter.set(v); this.currentPage.set(1); }
  setPageEvent(e: { page: number; pageSize: number }): void {
    this.pageSize.set(e.pageSize);
    this.currentPage.set(e.page);
  }
  setPageSize(s: number): void { this.pageSize.set(s); this.currentPage.set(1); }
}