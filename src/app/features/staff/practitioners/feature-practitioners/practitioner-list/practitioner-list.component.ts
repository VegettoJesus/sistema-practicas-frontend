import { Component, OnInit, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { PaginationComponent } from '@shared/ui';
import { paginate } from '@shared/util';
import { ConfirmDialogService, PageEvent } from '@shared/data-access';

import { PractitionersStore } from '../../data-access/practitioners-store.service';
import { Practitioner } from '../../data-access/practitioner.model';
import {
  PractitionerStatusPillComponent,
  PractitionerTypePillComponent
} from '../../ui';
import { initialsFromName } from '../../util/practitioner-status.util';

@Component({
  selector: 'app-practitioner-list',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    PaginationComponent,
    PractitionerStatusPillComponent,
    PractitionerTypePillComponent
  ],
  templateUrl: './practitioner-list.component.html',
  styleUrl: './practitioner-list.component.scss'
})
export class PractitionerListComponent implements OnInit {
  protected readonly store = inject(PractitionersStore);
  private confirmDialog = inject(ConfirmDialogService);

  readonly initials = initialsFromName;

  readonly paginated = computed(() =>
    paginate(this.store.filtered(), this.store.currentPage(), this.store.pageSize())
  );

  ngOnInit(): void { this.store.load(); }

  async remove(p: Practitioner): Promise<void> {
    const ok = await this.confirmDialog.confirm({
      title: '¿Eliminar practicante?',
      message: `Se eliminará "${p.nombreCompleto ?? p.id}" del sistema.`,
      confirmText: 'Eliminar',
      variant: 'danger'
    });
    if (!ok) return;

    this.store.remove(p.id).subscribe({
      next: () => this.store.markRemoved(p.id),
      error: err => {
        console.error(err);
        this.confirmDialog.confirm({
          title: 'No se pudo eliminar',
          message: 'Ocurrió un error al eliminar el practicante. Intenta nuevamente.',
          confirmText: 'Entendido',
          cancelText: '',
          variant: 'warning'
        });
      }
    });
  }

  onSearch(e: Event): void { this.store.setSearch((e.target as HTMLInputElement).value); }
  onStatusChange(e: Event): void { this.store.setStatus((e.target as HTMLSelectElement).value); }
  onPageChange(e: PageEvent): void {
    this.store.setPage(e.page);
    this.store.setPageSize(e.pageSize);
  }
}