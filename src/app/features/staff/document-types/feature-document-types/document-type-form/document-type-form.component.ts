import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';

import { DocumentTypesApiService } from '../../data-access/document-types-api.service';

@Component({
  selector: 'app-document-type-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './document-type-form.component.html',
  styleUrl: './document-type-form.component.scss'
})
export class DocumentTypeFormComponent implements OnInit {
  private fb = inject(FormBuilder);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private documentTypeService = inject(DocumentTypesApiService);

  isEditMode = false;
  documentTypeId: string | null = null;

  loading = signal(false);
  saving = signal(false);
  errorMessage: string | null = null;

  form = this.fb.group({
    name: ['', [Validators.required, Validators.maxLength(100)]],
    description: ['', [Validators.maxLength(250)]],
    requiresApproval: [false],
    mandatory: [false],
    active: [true]
  });

  ngOnInit(): void {
    this.documentTypeId = this.route.snapshot.paramMap.get('id');
    this.isEditMode = !!this.documentTypeId;

    if (this.isEditMode && this.documentTypeId) {
      this.loadDocumentType(this.documentTypeId);
    }
  }

  private loadDocumentType(id: string): void {
    this.loading.set(true);
    this.errorMessage = null;

    this.documentTypeService.getById(id).pipe(
      finalize(() => this.loading.set(false))
    ).subscribe({
      next: d => {
        try {
          this.form.patchValue({
            name: d.name ?? '',
            description: d.description ?? '',
            requiresApproval: d.requiresApproval ?? false,
            mandatory: d.mandatory ?? false,
            active: d.active ?? true
          });
        } catch (e) {
          console.error('Error en patchValue:', e);
          this.errorMessage = 'Los datos llegaron pero no se pudieron mostrar.';
        }
      },
      error: err => {
        console.error('Error en getById:', err);
        this.errorMessage = 'No se pudo cargar el tipo de documento.';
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

    const raw = this.form.getRawValue();
    const payload: any = {
      name: raw.name,
      description: raw.description || undefined,
      requiresApproval: raw.requiresApproval,
      mandatory: raw.mandatory,
      active: raw.active
    };

    const request = this.isEditMode && this.documentTypeId
      ? this.documentTypeService.update(this.documentTypeId, payload)
      : this.documentTypeService.create(payload);

    request.subscribe({
      next: () => {
        this.saving.set(false);
        this.router.navigate(['/staff/document-types']);
      },
      error: err => {
        console.error(err);
        this.saving.set(false);
        this.errorMessage = err?.error?.message || 'No se pudo guardar el tipo de documento.';
      }
    });
  }

  cancel(): void { this.router.navigate(['/staff/document-types']); }

  hasError(field: string): boolean {
    const control = this.form.get(field);
    return !!control && control.invalid && (control.dirty || control.touched);
  }
}