import { Component, computed, inject } from '@angular/core';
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
export class RoleListComponent {
  protected readonly store = inject(RolesStore);
  private confirmDialog = inject(ConfirmDialogService);

  readonly paginated = computed(() =>
    paginate(this.store.filtered(), this.store.currentPage(), this.store.pageSize())
  );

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

    try {
      await this.store.remove(r.id);
    } catch (err: any) {
      console.error(err);
      this.confirmDialog.confirm({
        title: 'No se pudo eliminar',
        message: err?.error?.message || 'No se pudo eliminar el rol.',
        confirmText: 'Entendido',
        cancelText: '',
        variant: 'warning'
      });
    }
  }

  onSearch(e: Event): void { this.store.setSearch((e.target as HTMLInputElement).value); }
  onPageChange(e: PageEvent): void {
    this.store.setPageEvent(e);
  }
}