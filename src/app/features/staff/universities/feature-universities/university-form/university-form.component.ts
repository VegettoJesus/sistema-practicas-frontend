import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

import { UniversitiesApiService } from '../../data-access/universities-api.service';
import { UniversityPayload } from '../../data-access/university.model';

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

  private async loadUniversity(id: string): Promise<void> {
    this.loading.set(true);
    this.errorMessage = null;

    try {
      const u = await this.universityService.getById(id);
      this.form.patchValue({
        name: u.name ?? '',
        acronyms: u.acronyms ?? '',
        management: u.management ?? null,
        active: u.active ?? true
      });
    } catch (err) {
      console.error('Error en getById:', err);
      this.errorMessage = 'No se pudo cargar la universidad.';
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

    const payload = this.form.getRawValue() as UniversityPayload;

    try {
      if (this.isEditMode && this.universityId) {
        await this.universityService.update(this.universityId, payload);
      } else {
        await this.universityService.create(payload);
      }
      this.router.navigate(['/staff/universities']);
    } catch (err: any) {
      console.error(err);
      this.errorMessage = err?.error?.message || 'No se pudo guardar la universidad.';
    } finally {
      this.saving.set(false);
    }
  }

  cancel(): void { this.router.navigate(['/staff/universities']); }

  hasError(field: string): boolean {
    const control = this.form.get(field);
    return !!control && control.invalid && (control.dirty || control.touched);
  }
}