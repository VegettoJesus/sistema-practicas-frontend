import { Component, OnInit, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { PaginationComponent } from '@shared/ui';
import { paginate } from '@shared/util';
import { ConfirmDialogService, PageEvent } from '@shared/data-access';

import { RolesStore } from '../../data-access/roles-store.service';
import { Role } from '../../data-access/role.model';
import { RoleStatusPillComponent, RoleTypePillComponent } from '../../ui';

@Component({
  selector: 'app-role-list',
  standalone: true,
  imports: [CommonModule, RouterLink, PaginationComponent, RoleStatusPillComponent, RoleTypePillComponent],
  templateUrl: './role-list.component.html',
  styleUrl: './role-list.component.scss'
})
export class RoleListComponent implements OnInit {
  protected readonly store = inject(RolesStore);
  private confirmDialog = inject(ConfirmDialogService);

  readonly paginated = computed(() =>
    paginate(this.store.filtered(), this.store.currentPage(), this.store.pageSize())
  );

  ngOnInit(): void { this.store.load(); }

  async remove(r: Role): Promise<void> {
    if (r.protected) return;

    const confirmed = await this.confirmDialog.confirm({
      title: '¿Eliminar rol?',
      message: `Se eliminará el rol "${r.name}" del sistema. Esta acción no se puede deshacer.`,
      confirmText: 'Eliminar',
      cancelText: 'Cancelar',
      variant: 'danger'
    });
    if (!confirmed) return;

    this.store.remove(r.id).subscribe({
      next: () => this.store.markRemoved(r.id),
      error: err => {
        console.error(err);
        this.confirmDialog.confirm({
          title: 'No se pudo eliminar',
          message: err?.error?.message || 'No se pudo eliminar el rol.',
          confirmText: 'Entendido',
          cancelText: '',
          variant: 'warning'
        });
      }
    });
  }

  onSearch(e: Event): void { this.store.setSearch((e.target as HTMLInputElement).value); }
  onPageChange(e: PageEvent): void {
    this.store.setPage(e.page);
    this.store.setPageSize(e.pageSize);
  }
}