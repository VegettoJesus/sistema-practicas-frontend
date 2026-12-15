import { Component, OnInit, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { PaginationComponent } from '@shared/ui';
import { paginate } from '@shared/util';
import { ConfirmDialogService, PageEvent } from '@shared/data-access';

import { HolidaysStore } from '../../data-access/holidays-store.service';
import { Holiday, HOLIDAY_TYPES } from '../../data-access/holiday.model';
import { HolidayStatusPillComponent, HolidayTypeBadgeComponent } from '../../ui';
import { formatHolidayDate, formatHolidayTime } from '../../util/holiday-type.util';

@Component({
  selector: 'app-holiday-list',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    PaginationComponent,
    HolidayStatusPillComponent,
    HolidayTypeBadgeComponent
  ],
  templateUrl: './holiday-list.component.html',
  styleUrl: './holiday-list.component.scss'
})
export class HolidayListComponent implements OnInit {
  protected readonly store = inject(HolidaysStore);
  private confirmDialog = inject(ConfirmDialogService);

  readonly holidayTypes = HOLIDAY_TYPES;
  readonly formatDate = formatHolidayDate;
  readonly formatTime = formatHolidayTime;

  readonly paginated = computed(() =>
    paginate(this.store.filtered(), this.store.currentPage(), this.store.pageSize())
  );

  ngOnInit(): void { this.store.load(); }

  async remove(h: Holiday): Promise<void> {
    const ok = await this.confirmDialog.confirm({
      title: '¿Deshabilitar feriado?',
      message: `El feriado "${h.name}" será marcado como inactivo.`,
      confirmText: 'Deshabilitar',
      variant: 'warning'
    });
    if (!ok) return;

    this.store.remove(h.id).subscribe({
      next: () => this.store.markInactive(h.id),
      error: err => {
        console.error(err);
        this.confirmDialog.confirm({
          title: 'No se pudo deshabilitar',
          message: err?.error?.message || 'Ocurrió un error inesperado.',
          confirmText: 'Entendido',
          cancelText: '',
          variant: 'warning'
        });
      }
    });
  }

  onSearch(e: Event): void { this.store.setSearch((e.target as HTMLInputElement).value); }
  onTypeChange(e: Event): void { this.store.setType((e.target as HTMLSelectElement).value); }
  onStatusChange(e: Event): void { this.store.setStatus((e.target as HTMLSelectElement).value); }
  onPageChange(e: PageEvent): void {
    this.store.setPage(e.page);
    this.store.setPageSize(e.pageSize);
  }
}