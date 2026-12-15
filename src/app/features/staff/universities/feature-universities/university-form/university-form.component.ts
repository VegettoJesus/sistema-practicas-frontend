import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';

import { UniversitiesApiService } from '../../data-access/universities-api.service';

@Component({
  selector: 'app-university-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './university-form.component.html',
  styleUrl: './university-form.component.scss'
})
export class UniversityFormComponent implements OnInit {
  private fb = inject(FormBuilder);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private universityService = inject(UniversitiesApiService);

  isEditMode = false;
  universityId: string | null = null;

  loading = signal(false);
  saving = signal(false);
  errorMessage: string | null = null;

  managementOptions = ['Pública', 'Privada'];

  form = this.fb.group({
    name: ['', [Validators.required, Validators.maxLength(150)]],
    acronyms: ['', [Validators.maxLength(20)]],
    management: [null as string | null],
    active: [true]
  });

  ngOnInit(): void {
    this.universityId = this.route.snapshot.paramMap.get('id');
    this.isEditMode = !!this.universityId;

    if (this.isEditMode && this.universityId) {
      this.loadUniversity(this.universityId);
    }
  }

  private loadUniversity(id: string): void {
    this.loading.set(true);
    this.errorMessage = null;

    this.universityService.getById(id).pipe(
      finalize(() => this.loading.set(false))
    ).subscribe({
      next: u => {
        try {
          this.form.patchValue({
            name: u.name ?? '',
            acronyms: u.acronyms ?? '',
            management: u.management ?? null,
            active: u.active ?? true
          });
        } catch (e) {
          console.error('Error en patchValue:', e);
          this.errorMessage = 'Los datos llegaron pero no se pudieron mostrar.';
        }
      },
      error: err => {
        console.error('Error en getById:', err);
        this.errorMessage = 'No se pudo cargar la universidad.';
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

    const request = this.isEditMode && this.universityId
      ? this.universityService.update(this.universityId, payload)
      : this.universityService.create(payload);

    request.subscribe({
      next: () => {
        this.saving.set(false);
        this.router.navigate(['/staff/universities']);
      },
      error: err => {
        console.error(err);
        this.saving.set(false);
        this.errorMessage = err?.error?.message || 'No se pudo guardar la universidad.';
      }
    });
  }

  cancel(): void { this.router.navigate(['/staff/universities']); }

  hasError(field: string): boolean {
    const control = this.form.get(field);
    return !!control && control.invalid && (control.dirty || control.touched);
  }
}