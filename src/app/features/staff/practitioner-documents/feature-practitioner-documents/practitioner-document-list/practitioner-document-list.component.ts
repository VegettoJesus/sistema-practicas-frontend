import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

import { PaginationComponent } from '@shared/ui';
import { paginate } from '@shared/util';
import { ConfirmDialogService, PageEvent } from '@shared/data-access';
import { AuthService } from '@core/services/auth.service';

import { PractitionerDocumentsStore } from '../../data-access/practitioner-documents-store.service';
import { PractitionerDocument } from '../../data-access/practitioner-document.model';
import {
  DocumentStatusPillComponent,
  DocumentApprovalPillComponent,
  DocumentTypeBadgeComponent,
  DocumentPractitionerAvatarComponent
} from '../../ui';
import { isPendingApproval } from '../../util/document-approval.util';

@Component({
  selector: 'app-practitioner-document-list',
  standalone: true,
  imports: [
    CommonModule, RouterLink, PaginationComponent,
    DocumentStatusPillComponent,
    DocumentApprovalPillComponent,
    DocumentTypeBadgeComponent,
    DocumentPractitionerAvatarComponent
  ],
  templateUrl: './practitioner-document-list.component.html',
  styleUrl: './practitioner-document-list.component.scss'
})
export class PractitionerDocumentListComponent implements OnInit {
  protected readonly store = inject(PractitionerDocumentsStore);
  private confirmDialog = inject(ConfirmDialogService);
  private authService = inject(AuthService);

  readonly canApprove = signal(false);
  readonly isPending = isPendingApproval;

  readonly paginated = computed(() =>
    paginate(this.store.filtered(), this.store.currentPage(), this.store.pageSize())
  );

  ngOnInit(): void {
    const roles = this.authService.getRoles();
    this.canApprove.set(roles.includes('ROLE_ADMIN') || roles.includes('ROLE_RRHH'));
    this.store.load();
  }

  approve(d: PractitionerDocument): void {
    this.confirmDialog.confirm({
      title: '¿Aprobar documento?',
      message: `El documento "${d.name}" será marcado como aprobado y quedará válido para el practicante.`,
      confirmText: 'Aprobar',
      cancelText: 'Cancelar',
      variant: 'info'
    }).then(ok => {
      if (!ok) return;
      this.store.approve(d.id).subscribe({
        next: updated => this.store.updateItem(updated),
        error: err => this.showError('No se pudo aprobar', err)
      });
    });
  }

  reject(d: PractitionerDocument): void {
    this.confirmDialog.prompt({
      title: '¿Rechazar documento?',
      message: `Indica el motivo del rechazo para "${d.name}". El practicante podrá volver a subirlo.`,
      confirmText: 'Rechazar',
      cancelText: 'Cancelar',
      variant: 'danger',
      inputLabel: 'Motivo del rechazo',
      inputPlaceholder: 'Ej: El DNI no es legible...',
      inputRequired: true
    }).then(comment => {
      if (comment === null) return;
      this.store.reject(d.id, comment).subscribe({
        next: updated => this.store.updateItem(updated),
        error: err => this.showError('No se pudo rechazar', err)
      });
    });
  }

  remove(d: PractitionerDocument): void {
    this.confirmDialog.confirm({
      title: '¿Deshabilitar documento?',
      message: `El documento "${d.name}" será marcado como inactivo. Puedes reactivarlo editándolo.`,
      confirmText: 'Deshabilitar',
      cancelText: 'Cancelar',
      variant: 'warning'
    }).then(confirmed => {
      if (!confirmed) return;
      this.store.remove(d.id).subscribe({
        next: () => this.store.markInactive(d.id),
        error: err => this.showError('No se pudo deshabilitar', err)
      });
    });
  }

  private showError(title: string, err: any): void {
    this.confirmDialog.confirm({
      title,
      message: err?.error?.message || 'Ocurrió un error inesperado.',
      confirmText: 'Entendido',
      cancelText: '',
      variant: 'warning'
    });
  }

  onSearch(e: Event): void { this.store.setSearch((e.target as HTMLInputElement).value); }
  onStatusChange(e: Event): void { this.store.setStatus((e.target as HTMLSelectElement).value); }
  onPageChange(e: PageEvent): void {
    this.store.setPage(e.page);
    this.store.setPageSize(e.pageSize);
  }
}