import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

import { InstitutesApiService } from '../../data-access/institutes-api.service';
import { InstitutesStore } from '../../data-access/institutes-store.service';
import { InstitutePayload } from '../../data-access/institute.model';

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
  private store = inject(InstitutesStore);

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

  private async loadInstitute(id: string): Promise<void> {
    this.loading.set(true);
    this.errorMessage = null;

    try {
      const i = await this.instituteService.getById(id);
      this.form.patchValue({
        name: i.name ?? '',
        acronyms: i.acronyms ?? '',
        management: i.management ?? null,
        active: i.active ?? true
      });
    } catch (err) {
      console.error('Error en getById:', err);
      this.errorMessage = 'No se pudo cargar el instituto.';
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
    const payload: InstitutePayload = {
      name: raw.name ?? '',
      acronyms: raw.acronyms ?? undefined,
      management: raw.management ?? undefined,
      active: raw.active ?? true
    };

    try {
      if (this.isEditMode && this.instituteId) {
        await this.store.update(this.instituteId, payload);
      } else {
        await this.store.create(payload);
      }
      this.router.navigate(['/staff/institutes']);
    } catch (err: any) {
      console.error(err);
      this.errorMessage = err?.error?.message || 'No se pudo guardar el instituto.';
    } finally {
      this.saving.set(false);
    }
  }

  cancel(): void { this.router.navigate(['/staff/institutes']); }

  hasError(field: string): boolean {
    const control = this.form.get(field);
    return !!control && control.invalid && (control.dirty || control.touched);
  }
}