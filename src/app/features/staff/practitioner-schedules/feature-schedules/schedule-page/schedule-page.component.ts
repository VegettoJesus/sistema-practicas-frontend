import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink, ActivatedRoute } from '@angular/router';

import { SchedulesStore } from '../../data-access/schedules-store.service';
import {
  DAYS_OF_WEEK, EXCEPTION_TYPES, ExceptionType,
  Schedule, ScheduleException
} from '../../data-access/schedule.model';
import {
  dayLabel, exceptionTypeLabel, typeNeedsHours,
  toInputTime, toApiTime, formatDate
} from '../../util/schedule-labels.util';
import {
  DayPillComponent, ExceptionTypeBadgeComponent, ScheduleStatusPillComponent
} from '../../ui';
import { ConfirmDialogService } from '@shared/data-access';

type Tab = 'schedules' | 'exceptions';

@Component({
  selector: 'app-schedule-page',
  standalone: true,
  imports: [
    CommonModule, ReactiveFormsModule, RouterLink,
    DayPillComponent, ExceptionTypeBadgeComponent, ScheduleStatusPillComponent
  ],
  templateUrl: './schedule-page.component.html',
  styleUrl: './schedule-page.component.scss'
})
export class SchedulePageComponent implements OnInit {
  private fb = inject(FormBuilder);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private confirmDialog = inject(ConfirmDialogService);
  protected readonly store = inject(SchedulesStore);

  saving = signal(false);
  errorMessage = signal<string | null>(null);
  activeTab = signal<Tab>('schedules');

  showScheduleModal = signal(false);
  showExceptionModal = signal(false);
  editingScheduleId = signal<string | null>(null);
  editingExceptionId = signal<string | null>(null);

  days = DAYS_OF_WEEK;
  exceptionTypes = EXCEPTION_TYPES;

  readonly dayLabel = dayLabel;
  readonly exceptionTypeLabel = exceptionTypeLabel;
  readonly toInputTime = toInputTime;
  readonly formatDate = formatDate;

  scheduleForm = this.fb.group({
    dayOfWeek: [1, Validators.required],
    startTime: ['08:00', Validators.required],
    endTime: ['17:00', Validators.required],
    validFrom: ['', Validators.required],
    validUntil: [null as string | null],
    active: [true]
  });

  exceptionForm = this.fb.group({
    date: ['', Validators.required],
    type: ['LIBRE' as ExceptionType, Validators.required],
    startTime: [null as string | null],
    endTime: [null as string | null],
    reason: [''],
    active: [true]
  });

  currentExceptionNeedsHours = computed(() =>
    typeNeedsHours(this.exceptionForm.get('type')?.value as ExceptionType)
  );

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) {
      this.router.navigate(['/staff/practitioners']);
      return;
    }
    this.store.loadAll();
  }

  switchTab(tab: Tab): void { this.activeTab.set(tab); }

  openScheduleModal(schedule?: Schedule): void {
    this.errorMessage.set(null);
    if (schedule) {
      this.editingScheduleId.set(schedule.id);
      this.scheduleForm.patchValue({
        dayOfWeek: schedule.dayOfWeek,
        startTime: toInputTime(schedule.startTime),
        endTime: toInputTime(schedule.endTime),
        validFrom: schedule.validFrom,
        validUntil: schedule.validUntil ?? null,
        active: schedule.active
      });
    } else {
      this.editingScheduleId.set(null);
      this.scheduleForm.reset({
        dayOfWeek: 1,
        startTime: '08:00',
        endTime: '17:00',
        validFrom: new Date().toISOString().substring(0, 10),
        validUntil: null,
        active: true
      });
    }
    this.showScheduleModal.set(true);
  }

  closeScheduleModal(): void {
    this.showScheduleModal.set(false);
    this.editingScheduleId.set(null);
  }

  saveSchedule(): void {
    if (this.scheduleForm.invalid) {
      this.scheduleForm.markAllAsTouched();
      return;
    }
    const raw = this.scheduleForm.getRawValue();

    if (raw.endTime! <= raw.startTime!) {
      this.errorMessage.set('La hora de fin debe ser posterior a la hora de inicio.');
      return;
    }

    this.saving.set(true);
    this.errorMessage.set(null);

    const payload: any = {
      practitionerId: this.store.practitionerId,
      dayOfWeek: raw.dayOfWeek,
      startTime: toApiTime(raw.startTime!),
      endTime: toApiTime(raw.endTime!),
      validFrom: raw.validFrom,
      validUntil: raw.validUntil || null,
      active: raw.active
    };

    this.store.saveSchedule(payload, this.editingScheduleId()).subscribe({
      next: () => {
        this.saving.set(false);
        this.closeScheduleModal();
        this.store.loadAll();
      },
      error: err => {
        console.error(err);
        this.saving.set(false);
        this.errorMessage.set(err?.error?.message || 'No se pudo guardar el horario.');
      }
    });
  }

  async deleteSchedule(s: Schedule): Promise<void> {
    const ok = await this.confirmDialog.confirm({
      title: '¿Eliminar horario?',
      message: `Se eliminará el horario de ${dayLabel(s.dayOfWeek)} de ${toInputTime(s.startTime)} a ${toInputTime(s.endTime)}.`,
      confirmText: 'Eliminar',
      variant: 'danger'
    });
    if (!ok) return;

    this.store.removeSchedule(s.id).subscribe({
      next: () => this.store.markScheduleRemoved(s.id),
      error: err => console.error(err)
    });
  }

  openExceptionModal(exception?: ScheduleException): void {
    this.errorMessage.set(null);
    if (exception) {
      this.editingExceptionId.set(exception.id);
      this.exceptionForm.patchValue({
        date: exception.date,
        type: exception.type,
        startTime: exception.startTime ? toInputTime(exception.startTime) : null,
        endTime: exception.endTime ? toInputTime(exception.endTime) : null,
        reason: exception.reason ?? '',
        active: exception.active
      });
    } else {
      this.editingExceptionId.set(null);
      this.exceptionForm.reset({
        date: new Date().toISOString().substring(0, 10),
        type: 'LIBRE',
        startTime: null,
        endTime: null,
        reason: '',
        active: true
      });
    }
    this.showExceptionModal.set(true);
  }

  closeExceptionModal(): void {
    this.showExceptionModal.set(false);
    this.editingExceptionId.set(null);
  }

  saveException(): void {
    if (this.exceptionForm.invalid) {
      this.exceptionForm.markAllAsTouched();
      return;
    }
    const raw = this.exceptionForm.getRawValue();
    const needsHours = typeNeedsHours(raw.type as ExceptionType);

    if (needsHours) {
      if (!raw.startTime || !raw.endTime) {
        this.errorMessage.set('Debes indicar hora de inicio y fin para este tipo.');
        return;
      }
      if (raw.endTime <= raw.startTime) {
        this.errorMessage.set('La hora de fin debe ser posterior a la hora de inicio.');
        return;
      }
    }

    this.saving.set(true);
    this.errorMessage.set(null);

    const payload: any = {
      practitionerId: this.store.practitionerId,
      date: raw.date,
      type: raw.type,
      startTime: needsHours ? toApiTime(raw.startTime!) : null,
      endTime: needsHours ? toApiTime(raw.endTime!) : null,
      reason: raw.reason || null,
      active: raw.active
    };

    this.store.saveException(payload, this.editingExceptionId()).subscribe({
      next: () => {
        this.saving.set(false);
        this.closeExceptionModal();
        this.store.loadAll();
      },
      error: err => {
        console.error(err);
        this.saving.set(false);
        this.errorMessage.set(err?.error?.message || 'No se pudo guardar la excepción.');
      }
    });
  }

  async deleteException(e: ScheduleException): Promise<void> {
    const ok = await this.confirmDialog.confirm({
      title: '¿Eliminar excepción?',
      message: `Se eliminará la excepción del ${formatDate(e.date)} (${exceptionTypeLabel(e.type)}).`,
      confirmText: 'Eliminar',
      variant: 'danger'
    });
    if (!ok) return;

    this.store.removeException(e.id).subscribe({
      next: () => this.store.markExceptionRemoved(e.id),
      error: err => console.error(err)
    });
  }

  goBack(): void { this.router.navigate(['/staff/practitioners']); }
}