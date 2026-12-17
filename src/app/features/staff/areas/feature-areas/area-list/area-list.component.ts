import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

import { AreasStore } from '../../data-access/areas-store.service';
import { AreaStatusPillComponent } from '../../ui';
import { Area } from '../../data-access/area.model';
import { PaginationComponent } from '@shared/ui';
import { paginate } from '@shared/util';
import { ConfirmDialogService, PageEvent } from '@shared/data-access';

@Component({
  selector: 'app-area-list',
  standalone: true,
  imports: [CommonModule, RouterLink, PaginationComponent, AreaStatusPillComponent],
  templateUrl: './area-list.component.html',
  styleUrl: './area-list.component.scss'
})
export class AreaListComponent {
  protected readonly store = inject(AreasStore);
  private confirmDialog = inject(ConfirmDialogService);

  paginated() {
    return paginate(this.store.filtered(), this.store.currentPage(), this.store.pageSize());
  }

  async remove(a: Area): Promise<void> {
    const ok = await this.confirmDialog.confirm({
      title: '¿Deshabilitar área?',
      message: `El área "${a.name}" será marcada como inactiva.`,
      confirmText: 'Deshabilitar',
      cancelText: 'Cancelar',
      variant: 'warning'
    });
    if (!ok) return;

    try {
      await this.store.disable(a);
    } catch (err: any) {
      this.confirmDialog.confirm({
        title: 'No se pudo deshabilitar',
        message: err?.error?.message || 'Error al deshabilitar.',
        confirmText: 'Entendido',
        cancelText: '',
        variant: 'warning'
      });
    }
  }

  initials(name?: string): string {
    if (!name) return '?';
    return name.split(' ').filter(Boolean).slice(0, 2).map(n => n[0].toUpperCase()).join('');
  }

  onSearch(e: Event): void {
    this.store.setSearch((e.target as HTMLInputElement).value);
  }

  onStatusChange(e: Event): void {
    const v = (e.target as HTMLSelectElement).value as 'ALL' | 'ACTIVE' | 'INACTIVE';
    this.store.setStatus(v);
  }

  onPageChange(e: PageEvent): void {
    this.store.setPageEvent(e);
  }
}