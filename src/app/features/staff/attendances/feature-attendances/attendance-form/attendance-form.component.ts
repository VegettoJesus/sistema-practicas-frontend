import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { finalize, forkJoin } from 'rxjs';

import { AttendancesApiService } from '../../data-access/attendances-api.service';
import { ATTENDANCE_STATUSES } from '../../data-access/attendance.model';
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
    status: ['PRESENTE' as any, Validators.required],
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

  private loadEditData(id: string): void {
    this.loading.set(true);
    forkJoin({
      practitioners: this.practitionerService.list(),
      attendance: this.attendanceService.getById(id)
    }).pipe(finalize(() => this.loading.set(false))).subscribe({
      next: ({ practitioners, attendance }) => {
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
      },
      error: err => {
        console.error(err);
        this.errorMessage = 'No se pudieron cargar los datos.';
      }
    });
  }

  private loadPractitioners(): void {
    this.loading.set(true);
    this.practitionerService.list().pipe(finalize(() => this.loading.set(false))).subscribe({
      next: data => this.practitioners.set(data),
      error: err => console.error(err)
    });
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const raw = this.form.getRawValue();
    const payload: any = {
      practitionerId: raw.practitionerId,
      date: raw.date,
      entryTime: raw.entryTime ? `${raw.entryTime}:00` : null,
      exitTime: raw.exitTime ? `${raw.exitTime}:00` : null,
      status: raw.status,
      observation: raw.observation || undefined
    };

    this.saving.set(true);
    this.errorMessage = null;

    const request = this.isEditMode && this.attendanceId
      ? this.attendanceService.update(this.attendanceId, payload)
      : this.attendanceService.create(payload);

    request.subscribe({
      next: () => {
        this.saving.set(false);
        this.router.navigate(['/staff/attendances']);
      },
      error: err => {
        console.error(err);
        this.saving.set(false);
        this.errorMessage = err?.error?.message || 'No se pudo guardar.';
      }
    });
  }

  cancel(): void {
    this.router.navigate(['/staff/attendances']);
  }

  hasError(field: string): boolean {
    const c = this.form.get(field);
    return !!c && c.invalid && (c.dirty || c.touched);
  }
}