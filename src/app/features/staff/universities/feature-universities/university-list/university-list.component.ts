import { Component, OnInit, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { PaginationComponent } from '@shared/ui';
import { paginate } from '@shared/util';
import { ConfirmDialogService, PageEvent } from '@shared/data-access';

import { UniversitiesStore } from '../../data-access/universities-store.service';
import { University } from '../../data-access/university.model';
import { UniversityStatusPillComponent } from '../../ui';

@Component({
  selector: 'app-university-list',
  standalone: true,
  imports: [CommonModule, RouterLink, PaginationComponent, UniversityStatusPillComponent],
  templateUrl: './university-list.component.html',
  styleUrl: './university-list.component.scss'
})
export class UniversityListComponent implements OnInit {
  protected readonly store = inject(UniversitiesStore);
  private confirmDialog = inject(ConfirmDialogService);

  readonly paginated = computed(() =>
    paginate(this.store.filtered(), this.store.currentPage(), this.store.pageSize())
  );

  ngOnInit(): void { this.store.load(); }

  async remove(u: University): Promise<void> {
    const ok = await this.confirmDialog.confirm({
      title: '¿Eliminar universidad?',
      message: `Se eliminará "${u.name}" del sistema.`,
      confirmText: 'Eliminar',
      variant: 'danger'
    });
    if (!ok) return;

    this.store.remove(u.id).subscribe({
      next: () => this.store.markRemoved(u.id),
      error: err => {
        console.error(err);
        this.confirmDialog.confirm({
          title: 'No se pudo eliminar',
          message: 'Ocurrió un error al eliminar la universidad.',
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