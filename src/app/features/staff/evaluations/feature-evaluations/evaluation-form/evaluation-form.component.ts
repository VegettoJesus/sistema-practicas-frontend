import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';

import { EvaluationsApiService } from '../../data-access/evaluations-api.service';
import { EvaluationsStore } from '../../data-access/evaluations-store.service';
import { EvaluationPayload } from '../../data-access/evaluation.model';

import { PractitionersApiService, Practitioner } from '@staff/practitioners';
import { PeriodsApiService, Period } from '@staff/periods';
import { PractitionerPeriodApiService } from '@staff/period-assignments';

@Component({
  selector: 'app-evaluation-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './evaluation-form.component.html',
  styleUrl: './evaluation-form.component.scss'
})
export class EvaluationFormComponent implements OnInit {
  private fb = inject(FormBuilder);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private evaluationService = inject(EvaluationsApiService);
  private store = inject(EvaluationsStore);
  private practitionerService = inject(PractitionersApiService);
  private periodService = inject(PeriodsApiService);
  private practitionerPeriodService = inject(PractitionerPeriodApiService);

  isEditMode = false;
  evaluationId: string | null = null;

  loading = signal(false);
  saving = signal(false);
  errorMessage = signal<string | null>(null);

  practitioners = signal<Practitioner[]>([]);
  periods = signal<Period[]>([]);

  private periodActiveSignal = signal<boolean | null>(null);
  currentPeriodActive = computed(() => {
    if (!this.isEditMode) return true;
    const state = this.periodActiveSignal();
    return state === null ? false : state;
  });

  form = this.fb.group({
    practitionerId: ['', Validators.required],
    periodId: ['', Validators.required],
    comment: ['', [Validators.maxLength(1000)]]
  });

  ngOnInit(): void {
    this.evaluationId = this.route.snapshot.paramMap.get('id');
    this.isEditMode = !!this.evaluationId;
    this.periodActiveSignal.set(null);
    this.loadData();
  }

  private async loadData(): Promise<void> {
    this.loading.set(true);
    this.errorMessage.set(null);

    try {
      const [practitioners, evaluation] = await Promise.all([
        this.practitionerService.list(),
        this.isEditMode && this.evaluationId
          ? this.evaluationService.getById(this.evaluationId)
          : Promise.resolve(null)
      ]);

      this.practitioners.set(practitioners);

      if (evaluation) {
        this.form.patchValue({
          practitionerId: evaluation.practitionerId,
          periodId: evaluation.periodId,
          comment: evaluation.comment ?? ''
        });
        await this.loadPeriodsForPractitioner(evaluation.practitionerId);

        this.form.get('practitionerId')?.disable();
        this.form.get('periodId')?.disable();
      }

      this.form.controls.practitionerId.valueChanges.subscribe(id => {
        if (!id) {
          this.periods.set([]);
          this.form.controls.periodId.setValue('');
          return;
        }
        this.loadPeriodsForPractitioner(id);
      });
    } catch (err) {
      console.error(err);
      this.errorMessage.set('No se pudieron cargar los datos.');
    } finally {
      this.loading.set(false);
    }
  }

  private async loadPeriodsForPractitioner(practitionerId: string): Promise<void> {
    try {
      const assignments = await this.practitionerPeriodService.listByPractitioner(practitionerId);
      const periodIds = new Set(assignments.map(a => a.periodId));

      const allPeriods = await this.periodService.list();
      const currentPeriodId = this.form.controls.periodId.value;

      const filtered = allPeriods.filter(p =>
        periodIds.has(p.id) && (p.active || p.id === currentPeriodId)
      );

      this.periods.set(filtered);

      const currentPeriod = allPeriods.find(p => p.id === currentPeriodId);
      this.periodActiveSignal.set(currentPeriod?.active ?? false);

      const current = this.form.controls.periodId.value;
      if (current && !filtered.some(p => p.id === current)) {
        this.form.controls.periodId.setValue('');
      }
    } catch (err) {
      console.error(err);
    }
  }

  async submit(): Promise<void> {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    if (this.isEditMode && this.currentPeriodActive() === false) {
      this.errorMessage.set(
        'No se puede editar: el período está inactivo. Reactívalo primero.'
      );
      return;
    }

    const raw = this.form.getRawValue();
    this.saving.set(true);
    this.errorMessage.set(null);

    const payload: EvaluationPayload = {
      practitionerId: raw.practitionerId ?? '',
      periodId: raw.periodId ?? '',
      comment: raw.comment || undefined
    };

    try {
      const result = this.isEditMode && this.evaluationId
        ? await this.store.update(this.evaluationId, payload)
        : await this.store.create(payload);

      if (!this.isEditMode) {
        this.router.navigate(['/staff/evaluations', result.id]);
      } else {
        this.router.navigate(['/staff/evaluations']);
      }
    } catch (err: any) {
      console.error(err);
      this.errorMessage.set(err?.error?.message || 'No se pudo guardar.');
    } finally {
      this.saving.set(false);
    }
  }

  cancel(): void {
    this.router.navigate(['/staff/evaluations']);
  }

  hasError(field: string): boolean {
    const c = this.form.get(field);
    return !!c && c.invalid && (c.dirty || c.touched);
  }
}