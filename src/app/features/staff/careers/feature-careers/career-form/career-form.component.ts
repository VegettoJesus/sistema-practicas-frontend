import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

import { CareersApiService } from '../../data-access/careers-api.service';
import { CareersStore } from '../../data-access/careers-store.service';
import { CareerPayload } from '../../data-access/career.model';

@Component({
  selector: 'app-career-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './career-form.component.html',
  styleUrl: './career-form.component.scss'
})
export class CareerFormComponent implements OnInit {
  private fb = inject(FormBuilder);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private careerService = inject(CareersApiService);
  private store = inject(CareersStore);

  isEditMode = false;
  careerId: string | null = null;

  loading = signal(false);
  saving = signal(false);
  errorMessage: string | null = null;

  form = this.fb.group({
    name: ['', [Validators.required, Validators.maxLength(150)]],
    active: [true]
  });

  ngOnInit(): void {
    this.careerId = this.route.snapshot.paramMap.get('id');
    this.isEditMode = !!this.careerId;

    if (this.isEditMode && this.careerId) {
      this.loadCareer(this.careerId);
    }
  }

  private async loadCareer(id: string): Promise<void> {
    this.loading.set(true);
    this.errorMessage = null;

    try {
      const career = await this.careerService.getById(id);
      this.form.patchValue({
        name: career.name ?? '',
        active: career.active ?? true
      });
    } catch (err) {
      console.error('Error en getById:', err);
      this.errorMessage = 'No se pudo cargar la carrera.';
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
    const payload: CareerPayload = {
      name: raw.name ?? '',
      active: raw.active ?? true
    };

    try {
      if (this.isEditMode && this.careerId) {
        await this.store.update(this.careerId, payload);
      } else {
        await this.store.create(payload);
      }
      this.router.navigate(['/staff/careers']);
    } catch (err: any) {
      console.error(err);
      this.errorMessage = err?.error?.message || 'No se pudo guardar la carrera.';
    } finally {
      this.saving.set(false);
    }
  }

  cancel(): void {
    this.router.navigate(['/staff/careers']);
  }

  hasError(field: string): boolean {
    const control = this.form.get(field);
    return !!control && control.invalid && (control.dirty || control.touched);
  }
}