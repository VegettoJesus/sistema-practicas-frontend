import { Injectable, computed, inject, signal } from '@angular/core';
import { httpResource } from '@angular/common/http';

import { environment } from '@env';
import { CalendarApiService } from './calendar-api.service';
import { CalendarEntry, CalendarDTO, CalendarPayload } from './calendar.model';
import { toCalendarModel } from '../util/calendar.mapper';
import { filterCalendarEntries } from '../util/calendar-filter.util';

@Injectable()
export class CalendarStore {
  private api = inject(CalendarApiService);

  private readonly resource = httpResource<CalendarDTO[]>(() => ({
    url: `${environment.apiUrl}/calendario`
  }));

  readonly search = signal('');
  readonly dayTypeFilter = signal<string>('ALL');
  readonly monthFilter = signal<string>('ALL');
  readonly currentPage = signal(1);
  readonly pageSize = signal(10);

  readonly entries = computed<CalendarEntry[]>(() => {
    if (!this.resource.hasValue()) return [];
    return this.resource.value().map(toCalendarModel);
  });

  readonly loading = computed(() => this.resource.isLoading());

  readonly error = computed(() => {
    if (!this.resource.error()) return null;
    return this.resource.statusCode() === 403
      ? 'No tienes permisos para ver el calendario.'
      : 'No se pudieron cargar los registros del calendario.';
  });

  readonly filtered = computed(() =>
    filterCalendarEntries(
      this.entries(),
      this.search(),
      this.dayTypeFilter(),
      this.monthFilter()
    )
  );

  readonly totalItems = computed(() => this.filtered().length);

  reload(): void {
    this.resource.reload();
  }

  async create(payload: CalendarPayload): Promise<CalendarEntry> {
    const created = await this.api.create(payload);
    this.resource.reload();
    return created;
  }

  async update(id: string, payload: CalendarPayload): Promise<CalendarEntry> {
    const updated = await this.api.update(id, payload);
    this.resource.reload();
    return updated;
  }

  async remove(id: string): Promise<void> {
    await this.api.remove(id);
    this.resource.reload();
  }

  setSearch(v: string): void { this.search.set(v); this.currentPage.set(1); }
  setDayType(v: string): void { this.dayTypeFilter.set(v); this.currentPage.set(1); }
  setMonth(v: string): void { this.monthFilter.set(v); this.currentPage.set(1); }
  setPageEvent(e: { page: number; pageSize: number }): void {
    this.pageSize.set(e.pageSize);
    this.currentPage.set(e.page);
  }
  setPageSize(s: number): void { this.pageSize.set(s); this.currentPage.set(1); }
}