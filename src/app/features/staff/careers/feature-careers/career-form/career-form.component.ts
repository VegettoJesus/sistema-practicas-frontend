import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';

import { CareersApiService } from '../../data-access/careers-api.service';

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

  private loadCareer(id: string): void {
    this.loading.set(true);
    this.errorMessage = null;

    this.careerService.getById(id).pipe(
      finalize(() => this.loading.set(false))
    ).subscribe({
      next: c => {
        try {
          this.form.patchValue({
            name: c.name ?? '',
            active: c.active ?? true
          });
        } catch (e) {
          console.error('Error en patchValue:', e);
          this.errorMessage = 'Los datos llegaron pero no se pudieron mostrar.';
        }
      },
      error: err => {
        console.error('Error en getById:', err);
        this.errorMessage = 'No se pudo cargar la carrera.';
      }
    });
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.saving.set(true);
    this.errorMessage = null;

    const payload = this.form.getRawValue() as any;

    const request = this.isEditMode && this.careerId
      ? this.careerService.update(this.careerId, payload)
      : this.careerService.create(payload);

    request.subscribe({
      next: () => {
        this.saving.set(false);
        this.router.navigate(['/staff/careers']);
      },
      error: err => {
        console.error(err);
        this.saving.set(false);
        this.errorMessage = err?.error?.message || 'No se pudo guardar la carrera.';
      }
    });
  }

  cancel(): void { this.router.navigate(['/staff/careers']); }

  hasError(field: string): boolean {
    const control = this.form.get(field);
    return !!control && control.invalid && (control.dirty || control.touched);
  }
}