import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

import { PeriodsApiService } from '../../data-access/periods-api.service';
import { PeriodsStore } from '../../data-access/periods-store.service';
import { PERIOD_TYPES, PeriodPayload, PeriodType } from '../../data-access/period.model';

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
  private store = inject(PeriodsStore);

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

  private async loadPeriod(id: string): Promise<void> {
    this.loading.set(true);
    this.errorMessage = null;

    try {
      const p = await this.periodService.getById(id);
      this.form.patchValue({
        name: p.name ?? '',
        type: (p.type as PeriodType) ?? 'TRIMESTRAL',
        startDate: p.startDate ?? '',
        endDate: p.endDate ?? '',
        active: p.active ?? true
      });
    } catch (err) {
      console.error('Error en getById:', err);
      this.errorMessage = 'No se pudo cargar el periodo.';
    } finally {
      this.loading.set(false);
    }
  }

  async submit(): Promise<void> {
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

    const payload: PeriodPayload = {
      name: raw.name ?? '',
      type: raw.type as PeriodType,
      startDate: raw.startDate ?? '',
      endDate: raw.endDate ?? '',
      active: raw.active ?? true
    };

    try {
      if (this.isEditMode && this.periodId) {
        await this.store.update(this.periodId, payload);
      } else {
        await this.store.create(payload);
      }
      this.router.navigate(['/staff/periods']);
    } catch (err: any) {
      console.error(err);
      this.errorMessage = err?.error?.message || 'No se pudo guardar el periodo.';
    } finally {
      this.saving.set(false);
    }
  }

  cancel(): void { this.router.navigate(['/staff/periods']); }

  hasError(field: string): boolean {
    const control = this.form.get(field);
    return !!control && control.invalid && (control.dirty || control.touched);
  }
}