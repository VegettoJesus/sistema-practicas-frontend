import { Injectable, computed, inject, signal } from '@angular/core';
import { CalendarApiService } from './calendar-api.service';
import { CalendarEntry } from './calendar.model';
import { filterCalendarEntries } from '../util/calendar-filter.util';

@Injectable()
export class CalendarStore {
  private api = inject(CalendarApiService);

  private readonly _list = signal<CalendarEntry[]>([]);
  private readonly _loading = signal(false);
  private readonly _error = signal<string | null>(null);

  readonly entries = this._list.asReadonly();
  readonly loading = this._loading.asReadonly();
  readonly error = this._error.asReadonly();

  readonly search = signal('');
  readonly dayTypeFilter = signal<string>('ALL');
  readonly monthFilter = signal<string>('ALL');
  readonly currentPage = signal(1);
  readonly pageSize = signal(10);

  readonly filtered = computed(() =>
    filterCalendarEntries(
      this._list(),
      this.search(),
      this.dayTypeFilter(),
      this.monthFilter()
    )
  );

  load(): void {
    this._loading.set(true);
    this._error.set(null);
    this.api.list().subscribe({
      next: data => { this._list.set(data); this._loading.set(false); },
      error: err => {
        console.error(err);
        this._error.set('No se pudieron cargar los registros del calendario.');
        this._loading.set(false);
      }
    });
  }

  remove(id: string) { return this.api.remove(id); }

  markRemoved(id: string): void {
    this._list.update(list => list.filter(x => x.id !== id));
  }

  setSearch(v: string): void { this.search.set(v); this.currentPage.set(1); }
  setDayType(v: string): void { this.dayTypeFilter.set(v); this.currentPage.set(1); }
  setMonth(v: string): void { this.monthFilter.set(v); this.currentPage.set(1); }
  setPage(p: number): void { this.currentPage.set(p); }
  setPageSize(s: number): void { this.pageSize.set(s); this.currentPage.set(1); }
}