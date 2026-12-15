import { Component, OnInit, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { PaginationComponent } from '@shared/ui';
import { paginate } from '@shared/util';
import { ConfirmDialogService, PageEvent } from '@shared/data-access';

import { CriteriaStore } from '../../data-access/criteria-store.service';
import { Criterion } from '../../data-access/criterion.model';
import {
  CriterionStatusPillComponent,
  CriterionAreaBadgeComponent,
  CriterionWeightBadgeComponent,
  CriterionHierarchyBadgeComponent
} from '../../ui';

@Component({
  selector: 'app-criterion-list',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    PaginationComponent,
    CriterionStatusPillComponent,
    CriterionAreaBadgeComponent,
    CriterionWeightBadgeComponent,
    CriterionHierarchyBadgeComponent
  ],
  templateUrl: './criterion-list.component.html',
  styleUrl: './criterion-list.component.scss'
})
export class CriterionListComponent implements OnInit {
  protected readonly store = inject(CriteriaStore);
  private confirmDialog = inject(ConfirmDialogService);

  readonly paginated = computed(() =>
    paginate(
      this.store.filtered(),
      this.store.currentPage(),
      this.store.pageSize()
    )
  );

  ngOnInit(): void { this.store.load(); }

  async remove(c: Criterion): Promise<void> {
    const ok = await this.confirmDialog.confirm({
      title: '¿Deshabilitar criterio?',
      message: `El criterio "${c.name}" será marcado como inactivo.`,
      confirmText: 'Deshabilitar',
      variant: 'warning'
    });
    if (!ok) return;

    this.store.remove(c.id).subscribe({
      next: () => this.store.markInactive(c.id),
      error: err => console.error(err)
    });
  }

  onSearch(e: Event): void { this.store.setSearch((e.target as HTMLInputElement).value); }
  onAreaChange(e: Event): void { this.store.setAreaFilter((e.target as HTMLSelectElement).value); }
  onStatusChange(e: Event): void { this.store.setStatusFilter((e.target as HTMLSelectElement).value); }
  onPageChange(e: PageEvent): void {
    this.store.setPage(e.page);
    this.store.setPageSize(e.pageSize);
  }
}