import { Component, OnInit, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { PaginationComponent } from '@shared/ui';
import { paginate } from '@shared/util';
import { ConfirmDialogService, PageEvent } from '@shared/data-access';

import { CareersStore } from '../../data-access/careers-store.service';
import { Career } from '../../data-access/career.model';
import { CareerStatusPillComponent } from '../../ui';

@Component({
  selector: 'app-career-list',
  standalone: true,
  imports: [CommonModule, RouterLink, PaginationComponent, CareerStatusPillComponent],
  templateUrl: './career-list.component.html',
  styleUrl: './career-list.component.scss'
})
export class CareerListComponent implements OnInit {
  protected readonly store = inject(CareersStore);
  private confirmDialog = inject(ConfirmDialogService);

  readonly paginated = computed(() =>
    paginate(this.store.filtered(), this.store.currentPage(), this.store.pageSize())
  );

  ngOnInit(): void { this.store.load(); }

  async remove(c: Career): Promise<void> {
    const confirmed = await this.confirmDialog.confirm({
      title: '¿Eliminar carrera?',
      message: `Se eliminará "${c.name}" del sistema. Esta acción no se puede deshacer.`,
      confirmText: 'Eliminar',
      cancelText: 'Cancelar',
      variant: 'danger'
    });
    if (!confirmed) return;

    this.store.remove(c.id).subscribe({
      next: () => this.store.markRemoved(c.id),
      error: err => {
        console.error(err);
        this.confirmDialog.confirm({
          title: 'No se pudo eliminar',
          message: 'Ocurrió un error al eliminar la carrera. Intenta nuevamente.',
          confirmText: 'Entendido',
          cancelText: '',
          variant: 'warning'
        });
      }
    });
  }

  initials(name?: string): string {
    if (!name) return '?';
    return name.split(' ').filter(Boolean).slice(0, 2).map(n => n[0].toUpperCase()).join('');
  }

  onSearch(e: Event): void { this.store.setSearch((e.target as HTMLInputElement).value); }
  onStatusChange(e: Event): void { this.store.setStatus((e.target as HTMLSelectElement).value); }
  onPageChange(e: PageEvent): void {
    this.store.setPage(e.page);
    this.store.setPageSize(e.pageSize);
  }
}