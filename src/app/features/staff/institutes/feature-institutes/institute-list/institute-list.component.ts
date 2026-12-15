import { Component, OnInit, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { PaginationComponent } from '@shared/ui';
import { paginate } from '@shared/util';
import { ConfirmDialogService, PageEvent } from '@shared/data-access';

import { InstitutesStore } from '../../data-access/institutes-store.service';
import { Institute } from '../../data-access/institute.model';
import { InstituteStatusPillComponent } from '../../ui';

@Component({
  selector: 'app-institute-list',
  standalone: true,
  imports: [CommonModule, RouterLink, PaginationComponent, InstituteStatusPillComponent],
  templateUrl: './institute-list.component.html',
  styleUrl: './institute-list.component.scss'
})
export class InstituteListComponent implements OnInit {
  protected readonly store = inject(InstitutesStore);
  private confirmDialog = inject(ConfirmDialogService);

  readonly paginated = computed(() =>
    paginate(this.store.filtered(), this.store.currentPage(), this.store.pageSize())
  );

  ngOnInit(): void { this.store.load(); }

  async remove(i: Institute): Promise<void> {
    const ok = await this.confirmDialog.confirm({
      title: '¿Eliminar instituto?',
      message: `Se eliminará "${i.name}" del sistema.`,
      confirmText: 'Eliminar',
      variant: 'danger'
    });
    if (!ok) return;

    this.store.remove(i.id).subscribe({
      next: () => this.store.markRemoved(i.id),
      error: err => {
        console.error(err);
        this.confirmDialog.confirm({
          title: 'No se pudo eliminar',
          message: 'Ocurrió un error al eliminar el instituto. Intenta nuevamente.',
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