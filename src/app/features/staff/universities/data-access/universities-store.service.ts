import { Injectable, computed, inject, signal } from '@angular/core';
import { httpResource } from '@angular/common/http';
import { environment } from '@env';
import { UniversitiesApiService } from './universities-api.service';
import { University, UniversityDTO } from './university.model';
import { toUniversityModel } from '../util/university.mapper';
import { filterUniversities } from '../util/university-filter.util';

@Injectable()
export class UniversitiesStore {
  private api = inject(UniversitiesApiService);

  private readonly resource = httpResource<UniversityDTO[]>(() => ({
    url: `${environment.apiUrl}/universidades`
  }));

  readonly universities = computed<University[]>(() => {
    if (!this.resource.hasValue()) return [];
    return this.resource.value().map(toUniversityModel);
  });

  readonly loading = computed(() => this.resource.isLoading());

  readonly error = computed(() => {
    if (!this.resource.error()) return null;
    return this.resource.statusCode() === 403
      ? 'No tienes permisos para ver universidades.'
      : 'No se pudieron cargar las universidades.';
  });

  readonly search = signal('');
  readonly statusFilter = signal<string>('ALL');
  readonly currentPage = signal(1);
  readonly pageSize = signal(10);

  readonly filtered = computed(() =>
    filterUniversities(this.universities(), this.search(), this.statusFilter())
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