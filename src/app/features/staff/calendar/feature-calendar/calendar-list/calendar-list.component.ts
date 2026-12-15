import { Component, OnInit, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { PaginationComponent } from '@shared/ui';
import { paginate } from '@shared/util';
import { ConfirmDialogService, PageEvent } from '@shared/data-access';

import { CalendarStore } from '../../data-access/calendar-store.service';
import {
  CalendarEntry, CALENDAR_DAY_TYPES, CALENDAR_MONTHS
} from '../../data-access/calendar.model';
import {
  CalendarDayTypeBadgeComponent,
  CalendarDateCellComponent
} from '../../ui';

@Component({
  selector: 'app-calendar-list',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    PaginationComponent,
    CalendarDayTypeBadgeComponent,
    CalendarDateCellComponent
  ],
  templateUrl: './calendar-list.component.html',
  styleUrl: './calendar-list.component.scss'
})
export class CalendarListComponent implements OnInit {
  protected readonly store = inject(CalendarStore);
  private confirmDialog = inject(ConfirmDialogService);

  readonly dayTypes = CALENDAR_DAY_TYPES;
  readonly months = CALENDAR_MONTHS.map(m => ({ value: String(m.value).padStart(2, '0'), label: m.label }));

  readonly paginated = computed(() =>
    paginate(this.store.filtered(), this.store.currentPage(), this.store.pageSize())
  );

  ngOnInit(): void { this.store.load(); }

  async remove(e: CalendarEntry): Promise<void> {
    const ok = await this.confirmDialog.confirm({
      title: '¿Eliminar registro?',
      message: `Se eliminará "${e.name}" del calendario.`,
      confirmText: 'Eliminar',
      variant: 'danger'
    });
    if (!ok) return;

    this.store.remove(e.id).subscribe({
      next: () => this.store.markRemoved(e.id),
      error: err => console.error(err)
    });
  }

  onSearch(e: Event): void { this.store.setSearch((e.target as HTMLInputElement).value); }
  onTypeChange(e: Event): void { this.store.setDayType((e.target as HTMLSelectElement).value); }
  onMonthChange(e: Event): void {
    const v = (e.target as HTMLSelectElement).value;
    if (v === 'ALL') this.store.setMonth('ALL');
    else this.store.setMonth(`${new Date().getFullYear()}-${v}`);
  }
  onPageChange(e: PageEvent): void {
    this.store.setPage(e.page);
    this.store.setPageSize(e.pageSize);
  }
}