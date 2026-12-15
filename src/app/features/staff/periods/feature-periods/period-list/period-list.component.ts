import { Component, OnInit, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { PaginationComponent } from '@shared/ui';
import { paginate } from '@shared/util';
import { ConfirmDialogService, PageEvent } from '@shared/data-access';

import { PeriodsStore } from '../../data-access/periods-store.service';
import { Period, PERIOD_TYPES } from '../../data-access/period.model';
import {
  PeriodStatusPillComponent,
  PeriodTypeBadgeComponent,
  CurrentPeriodBadgeComponent
} from '../../ui';
import { formatPeriodDate, isCurrentPeriod } from '../../util/period-current.util';

@Component({
  selector: 'app-period-list',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    PaginationComponent,
    PeriodStatusPillComponent,
    PeriodTypeBadgeComponent,
    CurrentPeriodBadgeComponent
  ],
  templateUrl: './period-list.component.html',
  styleUrl: './period-list.component.scss'
})
export class PeriodListComponent implements OnInit {
  protected readonly store = inject(PeriodsStore);
  private confirmDialog = inject(ConfirmDialogService);

  readonly periodTypes = PERIOD_TYPES;
  readonly formatDate = formatPeriodDate;
  readonly isCurrent = isCurrentPeriod;

  readonly paginated = computed(() =>
    paginate(this.store.filtered(), this.store.currentPage(), this.store.pageSize())
  );

  ngOnInit(): void { this.store.load(); }

  async remove(p: Period): Promise<void> {
    const confirmed = await this.confirmDialog.confirm({
      title: '¿Deshabilitar periodo?',
      message: `El periodo "${p.name}" será marcado como inactivo. Podrás reactivarlo editándolo.`,
      confirmText: 'Deshabilitar',
      cancelText: 'Cancelar',
      variant: 'warning'
    });
    if (!confirmed) return;

    this.store.remove(p.id).subscribe({
      next: () => this.store.markInactive(p.id),
      error: err => {
        console.error(err);
        this.confirmDialog.confirm({
          title: 'No se pudo deshabilitar',
          message: err?.error?.message || 'Ocurrió un error al deshabilitar el periodo.',
          confirmText: 'Entendido',
          cancelText: '',
          variant: 'warning'
        });
      }
    });
  }

  onSearch(e: Event): void { this.store.setSearch((e.target as HTMLInputElement).value); }
  onStatusChange(e: Event): void { this.store.setStatus((e.target as HTMLSelectElement).value); }
  onTypeChange(e: Event): void { this.store.setType((e.target as HTMLSelectElement).value); }
  onPageChange(e: PageEvent): void {
    this.store.setPage(e.page);
    this.store.setPageSize(e.pageSize);
  }
}