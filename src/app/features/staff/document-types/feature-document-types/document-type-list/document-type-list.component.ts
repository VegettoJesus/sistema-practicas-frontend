import { Component, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { PaginationComponent } from '@shared/ui';
import { paginate } from '@shared/util';
import { ConfirmDialogService, PageEvent } from '@shared/data-access';

import { DocumentTypesStore } from '../../data-access/document-types-store.service';
import { DocumentType } from '../../data-access/document-type.model';
import {
  DocumentTypeStatusPillComponent,
  DocumentTypeFlagBadgesComponent
} from '../../ui';

@Component({
  selector: 'app-document-type-list',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    PaginationComponent,
    DocumentTypeStatusPillComponent,
    DocumentTypeFlagBadgesComponent
  ],
  templateUrl: './document-type-list.component.html',
  styleUrl: './document-type-list.component.scss'
})
export class DocumentTypeListComponent {
  protected readonly store = inject(DocumentTypesStore);
  private confirmDialog = inject(ConfirmDialogService);

  readonly paginated = computed(() =>
    paginate(this.store.filtered(), this.store.currentPage(), this.store.pageSize())
  );

  async remove(d: DocumentType): Promise<void> {
    const confirmed = await this.confirmDialog.confirm({
      title: '¿Deshabilitar tipo de documento?',
      message: `El tipo "${d.name}" será marcado como inactivo. Puedes reactivarlo editándolo.`,
      confirmText: 'Deshabilitar',
      cancelText: 'Cancelar',
      variant: 'warning'
    });
    if (!confirmed) return;

    try {
      await this.store.remove(d.id);
    } catch (err) {
      console.error(err);
      this.confirmDialog.confirm({
        title: 'No se pudo deshabilitar',
        message: 'Ocurrió un error al deshabilitar el tipo. Intenta nuevamente.',
        confirmText: 'Entendido',
        cancelText: '',
        variant: 'warning'
      });
    }
  }

  onSearch(e: Event): void {
    this.store.setSearch((e.target as HTMLInputElement).value);
  }

  onStatusChange(e: Event): void {
    this.store.setStatus((e.target as HTMLSelectElement).value);
  }

  onPageChange(e: PageEvent): void {
    this.store.setPageEvent(e);
  }
}