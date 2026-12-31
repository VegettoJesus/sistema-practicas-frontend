import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

import { ObjectivesStore } from '../../data-access/objectives-store.service';
import { Objective } from '../../data-access/objective.model';
import { ObjectiveStatusPillComponent } from '../../ui';
import { PaginationComponent } from '@shared/ui';
import { paginate } from '@shared/util';
import { ConfirmDialogService, PageEvent } from '@shared/data-access';

@Component({
  selector: 'app-objective-list',
  standalone: true,
  imports: [CommonModule, RouterLink, PaginationComponent, ObjectiveStatusPillComponent],
  templateUrl: './objective-list.component.html',
  styleUrl: './objective-list.component.scss'
})
export class ObjectiveListComponent {
  protected readonly store = inject(ObjectivesStore);
  private confirmDialog = inject(ConfirmDialogService);

  paginated(): Objective[] {
    return paginate(this.store.filtered(), this.store.currentPage(), this.store.pageSize());
  }

  async remove(o: Objective): Promise<void> {
    const ok = await this.confirmDialog.confirm({
      title: '¿Eliminar objetivo?',
      message: `El objetivo "${o.title}" será marcado como inactivo.`,
      confirmText: 'Eliminar',
      variant: 'danger'
    });
    if (!ok) return;
    try {
      await this.store.disable(o);
    } catch (err: any) {
      this.confirmDialog.confirm({
        title: 'No se pudo eliminar',
        message: err?.error?.message || 'Error al eliminar.',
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
    const v = (e.target as HTMLSelectElement).value as any;
    this.store.setStatus(v);
  }

  onPractitionerChange(e: Event): void {
    this.store.setPractitioner((e.target as HTMLSelectElement).value);
  }

  onPageChange(e: PageEvent): void {
    this.store.setPageEvent(e);
  }

  truncate(s?: string, max = 90): string {
    if (!s) return '—';
    return s.length > max ? s.substring(0, max) + '…' : s;
  }
}