import { Injectable, computed, inject, signal } from '@angular/core';
import { httpResource } from '@angular/common/http';

import { environment } from '@env';
import { HolidaysApiService } from './holidays-api.service';
import { Holiday, HolidayDTO, HolidayPayload } from './holiday.model';
import { toHolidayModel } from '../util/holiday.mapper';
import { filterHolidays } from '../util/holiday-filter.util';

@Injectable()
export class HolidaysStore {
  private api = inject(HolidaysApiService);

  private readonly resource = httpResource<HolidayDTO[]>(() => ({
    url: `${environment.apiUrl}/feriados`
  }));

  readonly search = signal('');
  readonly typeFilter = signal<string>('ALL');
  readonly statusFilter = signal<string>('ALL');
  readonly currentPage = signal(1);
  readonly pageSize = signal(10);

  readonly holidays = computed<Holiday[]>(() => {
    if (!this.resource.hasValue()) return [];
    return this.resource.value().map(toHolidayModel);
  });

  readonly loading = computed(() => this.resource.isLoading());

  readonly error = computed(() => {
    if (!this.resource.error()) return null;
    return this.resource.statusCode() === 403
      ? 'No tienes permisos para ver feriados.'
      : 'No se pudieron cargar los feriados.';
  });

  readonly filtered = computed(() =>
    filterHolidays(this.holidays(), this.search(), this.typeFilter(), this.statusFilter())
  );

  readonly totalItems = computed(() => this.filtered().length);

  reload(): void {
    this.resource.reload();
  }

  async create(payload: HolidayPayload): Promise<Holiday> {
    const created = await this.api.create(payload);
    this.resource.reload();
    return created;
  }

  async update(id: string, payload: HolidayPayload): Promise<Holiday> {
    const updated = await this.api.update(id, payload);
    this.resource.reload();
    return updated;
  }

  async remove(id: string): Promise<void> {
    await this.api.remove(id);
    this.resource.reload();
  }

  setSearch(v: string): void { this.search.set(v); this.currentPage.set(1); }
  setType(v: string): void { this.typeFilter.set(v); this.currentPage.set(1); }
  setStatus(v: string): void { this.statusFilter.set(v); this.currentPage.set(1); }
  setPageEvent(e: { page: number; pageSize: number }): void {
    this.pageSize.set(e.pageSize);
    this.currentPage.set(e.page);
  }
  setPageSize(s: number): void { this.pageSize.set(s); this.currentPage.set(1); }
}