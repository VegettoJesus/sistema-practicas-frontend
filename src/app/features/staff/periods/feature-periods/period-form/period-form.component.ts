import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';

import { PeriodsApiService } from '../../data-access/periods-api.service';
import { PERIOD_TYPES, PeriodType } from '../../data-access/period.model';

@Component({
  selector: 'app-period-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './period-form.component.html',
  styleUrl: './period-form.component.scss'
})
export class PeriodFormComponent implements OnInit {
  private fb = inject(FormBuilder);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private periodService = inject(PeriodsApiService);

  isEditMode = false;
  periodId: string | null = null;

  loading = signal(false);
  saving = signal(false);
  errorMessage: string | null = null;

  periodTypes = PERIOD_TYPES;

  form = this.fb.group({
    name: ['', [Validators.required, Validators.maxLength(100)]],
    type: ['TRIMESTRAL' as PeriodType, Validators.required],
    startDate: ['', Validators.required],
    endDate: ['', Validators.required],
    active: [true]
  });

  ngOnInit(): void {
    this.periodId = this.route.snapshot.paramMap.get('id');
    this.isEditMode = !!this.periodId;

    if (this.isEditMode && this.periodId) {
      this.loadPeriod(this.periodId);
    }
  }

  private loadPeriod(id: string): void {
    this.loading.set(true);
    this.errorMessage = null;

    this.periodService.getById(id).pipe(
      finalize(() => this.loading.set(false))
    ).subscribe({
      next: p => {
        try {
          this.form.patchValue({
            name: p.name ?? '',
            type: (p.type as PeriodType) ?? 'TRIMESTRAL',
            startDate: p.startDate ?? '',
            endDate: p.endDate ?? '',
            active: p.active ?? true
          });
        } catch (e) {
          console.error('Error en patchValue:', e);
          this.errorMessage = 'Los datos llegaron pero no se pudieron mostrar.';
        }
      },
      error: err => {
        console.error('Error en getById:', err);
        this.errorMessage = 'No se pudo cargar el periodo.';
      }
    });
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const raw = this.form.getRawValue();

    if (raw.startDate && raw.endDate && raw.endDate < raw.startDate) {
      this.errorMessage = 'La fecha de fin no puede ser anterior a la fecha de inicio.';
      return;
    }

    this.saving.set(true);
    this.errorMessage = null;

    const payload: any = {
      name: raw.name,
      type: raw.type,
      startDate: raw.startDate,
      endDate: raw.endDate,
      active: raw.active
    };

    const request = this.isEditMode && this.periodId
      ? this.periodService.update(this.periodId, payload)
      : this.periodService.create(payload);

    request.subscribe({
      next: () => {
        this.saving.set(false);
        this.router.navigate(['/staff/periods']);
      },
      error: err => {
        console.error(err);
        this.saving.set(false);
        this.errorMessage = err?.error?.message || 'No se pudo guardar el periodo.';
      }
    });
  }

  cancel(): void { this.router.navigate(['/staff/periods']); }

  hasError(field: string): boolean {
    const control = this.form.get(field);
    return !!control && control.invalid && (control.dirty || control.touched);
  }
}