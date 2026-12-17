import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

import { AttendancesApiService } from '../../data-access/attendances-api.service';
import { AttendancesStore } from '../../data-access/attendances-store.service';
import { ATTENDANCE_STATUSES, AttendancePayload, AttendanceStatus } from '../../data-access/attendance.model';
import { PractitionersApiService, Practitioner } from '@staff/practitioners';

@Component({
  selector: 'app-attendance-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './attendance-form.component.html',
  styleUrl: './attendance-form.component.scss'
})
export class AttendanceFormComponent implements OnInit {
  private fb = inject(FormBuilder);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private attendanceService = inject(AttendancesApiService);
  private practitionerService = inject(PractitionersApiService);
  private store = inject(AttendancesStore);

  isEditMode = false;
  attendanceId: string | null = null;

  loading = signal(false);
  saving = signal(false);
  errorMessage: string | null = null;

  practitioners = signal<Practitioner[]>([]);
  statuses = ATTENDANCE_STATUSES.filter(s => s.value !== 'JUSTIFICADO');

  form = this.fb.group({
    practitionerId: ['', Validators.required],
    date: ['', Validators.required],
    entryTime: [null as string | null],
    exitTime: [null as string | null],
    status: ['PRESENTE' as AttendanceStatus, Validators.required],
    observation: ['']
  });

  ngOnInit(): void {
    this.attendanceId = this.route.snapshot.paramMap.get('id');
    this.isEditMode = !!this.attendanceId;

    if (this.isEditMode && this.attendanceId) {
      this.loadEditData(this.attendanceId);
    } else {
      this.loadPractitioners();
    }
  }

  private async loadEditData(id: string): Promise<void> {
    this.loading.set(true);
    this.errorMessage = null;

    try {
      const [attendance, practitioners] = await Promise.all([
        this.attendanceService.getById(id),
        this.practitionerService.list()
      ]);

      this.practitioners.set(practitioners);

      queueMicrotask(() => {
        this.form.patchValue({
          practitionerId: attendance.practitionerId,
          date: attendance.date,
          entryTime: attendance.entryTime?.substring(0, 5) ?? null,
          exitTime: attendance.exitTime?.substring(0, 5) ?? null,
          status: attendance.status ?? 'PRESENTE',
          observation: attendance.observation ?? ''
        });
        this.form.get('practitionerId')?.disable();
      });
    } catch (err) {
      console.error(err);
      this.errorMessage = 'No se pudieron cargar los datos.';
    } finally {
      this.loading.set(false);
    }
  }

  private async loadPractitioners(): Promise<void> {
    this.loading.set(true);
    try {
      const data = await this.practitionerService.list();
      this.practitioners.set(data);
    } catch (err) {
      console.error(err);
    } finally {
      this.loading.set(false);
    }
  }

  async submit(): Promise<void> {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.saving.set(true);
    this.errorMessage = null;

    const raw = this.form.getRawValue();
    const payload: AttendancePayload = {
      practitionerId: raw.practitionerId ?? '',
      date: raw.date ?? '',
      entryTime: raw.entryTime ? `${raw.entryTime}:00` : null,
      exitTime: raw.exitTime ? `${raw.exitTime}:00` : null,
      status: raw.status as AttendanceStatus,
      observation: raw.observation || undefined
    };

    try {
      if (this.isEditMode && this.attendanceId) {
        await this.store.update(this.attendanceId, payload);
      } else {
        await this.store.create(payload);
      }
      this.router.navigate(['/staff/attendances']);
    } catch (err: any) {
      console.error(err);
      this.errorMessage = err?.error?.message || 'No se pudo guardar.';
    } finally {
      this.saving.set(false);
    }
  }

  cancel(): void {
    this.router.navigate(['/staff/attendances']);
  }

  hasError(field: string): boolean {
    const c = this.form.get(field);
    return !!c && c.invalid && (c.dirty || c.touched);
  }
}