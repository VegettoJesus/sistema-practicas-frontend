import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';

import { InstitutesApiService } from '../../data-access/institutes-api.service';

@Component({
  selector: 'app-institute-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './institute-form.component.html',
  styleUrl: './institute-form.component.scss'
})
export class InstituteFormComponent implements OnInit {
  private fb = inject(FormBuilder);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private instituteService = inject(InstitutesApiService);

  isEditMode = false;
  instituteId: string | null = null;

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
    this.instituteId = this.route.snapshot.paramMap.get('id');
    this.isEditMode = !!this.instituteId;

    if (this.isEditMode && this.instituteId) {
      this.loadInstitute(this.instituteId);
    }
  }

  private loadInstitute(id: string): void {
    this.loading.set(true);
    this.errorMessage = null;

    this.instituteService.getById(id).pipe(
      finalize(() => this.loading.set(false))
    ).subscribe({
      next: i => {
        try {
          this.form.patchValue({
            name: i.name ?? '',
            acronyms: i.acronyms ?? '',
            management: i.management ?? null,
            active: i.active ?? true
          });
        } catch (e) {
          console.error('Error en patchValue:', e);
          this.errorMessage = 'Los datos llegaron pero no se pudieron mostrar.';
        }
      },
      error: err => {
        console.error('Error en getById:', err);
        this.errorMessage = 'No se pudo cargar el instituto.';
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

    const request = this.isEditMode && this.instituteId
      ? this.instituteService.update(this.instituteId, payload)
      : this.instituteService.create(payload);

    request.subscribe({
      next: () => {
        this.saving.set(false);
        this.router.navigate(['/staff/institutes']);
      },
      error: err => {
        console.error(err);
        this.saving.set(false);
        this.errorMessage = err?.error?.message || 'No se pudo guardar el instituto.';
      }
    });
  }

  cancel(): void { this.router.navigate(['/staff/institutes']); }

  hasError(field: string): boolean {
    const control = this.form.get(field);
    return !!control && control.invalid && (control.dirty || control.touched);
  }
}