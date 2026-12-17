import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

import { DocumentTypesApiService } from '../../data-access/document-types-api.service';
import { DocumentTypesStore } from '../../data-access/document-types-store.service';
import { DocumentTypePayload } from '../../data-access/document-type.model';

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
  private store = inject(DocumentTypesStore);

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

  private async loadDocumentType(id: string): Promise<void> {
    this.loading.set(true);
    this.errorMessage = null;

    try {
      const d = await this.documentTypeService.getById(id);
      this.form.patchValue({
        name: d.name ?? '',
        description: d.description ?? '',
        requiresApproval: d.requiresApproval ?? false,
        mandatory: d.mandatory ?? false,
        active: d.active ?? true
      });
    } catch (err) {
      console.error('Error en getById:', err);
      this.errorMessage = 'No se pudo cargar el tipo de documento.';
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
    const payload: DocumentTypePayload = {
      name: raw.name ?? '',
      description: raw.description || undefined,
      requiresApproval: raw.requiresApproval ?? false,
      mandatory: raw.mandatory ?? false,
      active: raw.active ?? true
    };

    try {
      if (this.isEditMode && this.documentTypeId) {
        await this.store.update(this.documentTypeId, payload);
      } else {
        await this.store.create(payload);
      }
      this.router.navigate(['/staff/document-types']);
    } catch (err: any) {
      console.error(err);
      this.errorMessage = err?.error?.message || 'No se pudo guardar el tipo de documento.';
    } finally {
      this.saving.set(false);
    }
  }

  cancel(): void { this.router.navigate(['/staff/document-types']); }

  hasError(field: string): boolean {
    const control = this.form.get(field);
    return !!control && control.invalid && (control.dirty || control.touched);
  }
}