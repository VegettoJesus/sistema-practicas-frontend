import { Component, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { PaginationComponent } from '@shared/ui';
import { paginate } from '@shared/util';
import { ConfirmDialogService, PageEvent } from '@shared/data-access';

import { EvaluationsStore } from '../../data-access/evaluations-store.service';
import { Evaluation, EvaluationStatus } from '../../data-access/evaluation.model';
import {
  EvaluationStatusPillComponent,
  EvaluationAverageBadgeComponent,
  EvaluationNotesCountComponent
} from '../../ui';

@Component({
  selector: 'app-evaluation-list',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    PaginationComponent,
    EvaluationStatusPillComponent,
    EvaluationAverageBadgeComponent,
    EvaluationNotesCountComponent
  ],
  templateUrl: './evaluation-list.component.html',
  styleUrl: './evaluation-list.component.scss'
})
export class EvaluationListComponent {
  protected readonly store = inject(EvaluationsStore);
  private confirmDialog = inject(ConfirmDialogService);

  statuses: { value: EvaluationStatus; label: string }[] = [
    { value: 'BORRADOR',   label: 'Borrador'   },
    { value: 'COMPLETADA', label: 'Completada' },
    { value: 'ANULADA',    label: 'Anulada'    }
  ];

  readonly paginated = computed(() =>
    paginate(this.store.filtered(), this.store.currentPage(), this.store.pageSize())
  );

  async remove(e: Evaluation): Promise<void> {
    const ok = await this.confirmDialog.confirm({
      title: '¿Eliminar evaluación?',
      message: `Se eliminará la evaluación de "${e.practitionerName}" (${e.periodName}).`,
      confirmText: 'Eliminar',
      variant: 'danger'
    });
    if (!ok) return;

    try {
      await this.store.remove(e.id);
    } catch (err) {
      console.error(err);
    }
  }

  onSearch(e: Event): void { this.store.setSearch((e.target as HTMLInputElement).value); }
  onStatusChange(e: Event): void { this.store.setStatus((e.target as HTMLSelectElement).value); }
  onPageChange(e: PageEvent): void { this.store.setPageEvent(e); }
}