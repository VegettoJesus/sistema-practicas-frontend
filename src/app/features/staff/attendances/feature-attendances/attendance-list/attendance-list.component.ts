import { Component, OnInit, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { PaginationComponent } from '@shared/ui';
import { paginate } from '@shared/util';
import { ConfirmDialogService, PageEvent } from '@shared/data-access';

import { AttendancesStore } from '../../data-access/attendances-store.service';
import { JustificationDialogService } from '../../data-access/justification-dialog.service';
import { Attendance, ATTENDANCE_STATUSES } from '../../data-access/attendance.model';
import { AttendanceStatusPillComponent, JustificationStatusBadgeComponent } from '../../ui';
import { formatDate, formatTime, formatMinutes } from '../../util/attendance-status.util';

@Component({
  selector: 'app-attendance-list',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    PaginationComponent,
    AttendanceStatusPillComponent,
    JustificationStatusBadgeComponent
  ],
  templateUrl: './attendance-list.component.html',
  styleUrl: './attendance-list.component.scss'
})
export class AttendanceListComponent implements OnInit {
  protected readonly store = inject(AttendancesStore);
  private justificationDialog = inject(JustificationDialogService);
  private confirmDialog = inject(ConfirmDialogService);

  readonly statuses = ATTENDANCE_STATUSES;

  readonly formatDate = formatDate;
  readonly formatTime = formatTime;
  readonly formatMinutes = formatMinutes;

  readonly paginated = computed(() =>
    paginate(
      this.store.filtered(),
      this.store.currentPage(),
      this.store.pageSize()
    )
  );

  ngOnInit(): void { this.store.load(); }

  openJustificationDialog(a: Attendance): void {
    const existing = this.store.justificationFor(a);
    this.justificationDialog.open({
      attendanceId: a.id,
      attendanceDate: a.date,
      practitionerName: a.practitionerName,
      existing,
      onSuccess: () => this.store.load()
    });
  }

  async remove(a: Attendance): Promise<void> {
    const ok = await this.confirmDialog.confirm({
      title: '¿Eliminar asistencia?',
      message: `Se eliminará la asistencia de "${a.practitionerName ?? '—'}" del ${formatDate(a.date)}.`,
      confirmText: 'Eliminar',
      variant: 'danger'
    });
    if (!ok) return;

    this.store.remove(a.id).subscribe({
      next: () => this.store.markRemoved(a.id),
      error: err => console.error(err)
    });
  }

  onSearch(e: Event): void { this.store.setSearch((e.target as HTMLInputElement).value); }
  onStatusChange(e: Event): void { this.store.setStatus((e.target as HTMLSelectElement).value); }
  onDateFromChange(e: Event): void { this.store.setDateFrom((e.target as HTMLInputElement).value || ''); }
  onDateToChange(e: Event): void { this.store.setDateTo((e.target as HTMLInputElement).value || ''); }
  clearDates(): void { this.store.clearDates(); }
  setTodayRange(): void { this.store.setTodayRange(); }
  onPageChange(e: PageEvent): void {
    this.store.setPage(e.page);
    this.store.setPageSize(e.pageSize);
  }
}