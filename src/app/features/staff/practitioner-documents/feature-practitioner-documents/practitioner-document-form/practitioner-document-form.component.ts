import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { finalize, forkJoin } from 'rxjs';

import { PractitionerDocumentsApiService } from '../../data-access/practitioner-documents-api.service';
import {
  buildSuggestedFileName, formatFileSize, renamePdfFile
} from '../../util/document-filename.util';

import { PractitionersApiService, Practitioner } from '@staff/practitioners';
import { DocumentTypesApiService, DocumentType } from '@staff/document-types';

const MAX_FILE_SIZE_MB = 10;

@Component({
  selector: 'app-practitioner-document-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './practitioner-document-form.component.html',
  styleUrl: './practitioner-document-form.component.scss'
})
export class PractitionerDocumentFormComponent implements OnInit {
  private fb = inject(FormBuilder);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private documentService = inject(PractitionerDocumentsApiService);
  private documentTypeService = inject(DocumentTypesApiService);
  private practitionerService = inject(PractitionersApiService);

  isEditMode = false;
  documentId: string | null = null;

  loading = signal(false);
  saving = signal(false);
  errorMessage: string | null = null;

  practitioners = signal<Practitioner[]>([]);
  documentTypes = signal<DocumentType[]>([]);
  selectedFile = signal<File | null>(null);
  existingFileUrl = signal<string | null>(null);
  existingFileName = signal<string | null>(null);
  isDragging = signal(false);
  fileError = signal<string | null>(null);
  fileName = signal<string>('');
  fileNameEdited = signal<boolean>(false);

  maxFileSizeMb = MAX_FILE_SIZE_MB;
  readonly formatSize = formatFileSize;

  form = this.fb.group({
    practitionerId: ['', Validators.required],
    documentTypeId: ['', Validators.required],
    active: [true]
  });

  constructor() {
    this.form.valueChanges
      .pipe(takeUntilDestroyed())
      .subscribe(() => {
        const file = this.selectedFile();
        if (file && !this.fileNameEdited()) {
          this.fileName.set(this.buildSuggested(file));
        }
      });
  }

  ngOnInit(): void {
    this.documentId = this.route.snapshot.paramMap.get('id');
    this.isEditMode = !!this.documentId;

    if (this.isEditMode && this.documentId) {
      this.loadEditModeData(this.documentId);
    } else {
      this.loadCatalogs();
    }
  }

  private loadEditModeData(id: string): void {
    this.loading.set(true);
    this.errorMessage = null;

    forkJoin({
      practitioners: this.practitionerService.list(),
      documentTypes: this.documentTypeService.list(),
      document: this.documentService.getById(id)
    }).pipe(finalize(() => this.loading.set(false))).subscribe({
      next: ({ practitioners, documentTypes, document }) => {
        this.practitioners.set(practitioners);
        this.documentTypes.set(
          documentTypes.filter(d => d.active || d.id === document.documentTypeId)
        );
        this.existingFileUrl.set(document.fileUrl);
        this.existingFileName.set(document.name);

        queueMicrotask(() => {
          this.form.patchValue({
            practitionerId: document.practitionerId,
            documentTypeId: document.documentTypeId,
            active: document.active
          });
          this.form.get('practitionerId')?.disable();
          this.form.get('documentTypeId')?.disable();
        });
      },
      error: err => {
        console.error('Error cargando:', err);
        this.errorMessage = 'No se pudieron cargar los datos del documento.';
      }
    });
  }

  private loadCatalogs(): void {
    this.loading.set(true);
    this.errorMessage = null;

    forkJoin({
      practitioners: this.practitionerService.list(),
      documentTypes: this.documentTypeService.listActive()
    }).pipe(finalize(() => this.loading.set(false))).subscribe({
      next: ({ practitioners, documentTypes }) => {
        this.practitioners.set(practitioners);
        this.documentTypes.set(documentTypes);
      },
      error: err => {
        console.error('Error cargando catálogos:', err);
        this.errorMessage = 'No se pudieron cargar los catálogos.';
      }
    });
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0] ?? null;
    this.handleFile(file);
    input.value = '';
  }

  onFileDropped(event: DragEvent): void {
    event.preventDefault();
    this.isDragging.set(false);
    const file = event.dataTransfer?.files?.[0] ?? null;
    this.handleFile(file);
  }

  onDragOver(event: DragEvent): void {
    event.preventDefault();
    this.isDragging.set(true);
  }

  onDragLeave(event: DragEvent): void {
    event.preventDefault();
    this.isDragging.set(false);
  }

  private handleFile(file: File | null): void {
    this.fileError.set(null);
    this.selectedFile.set(null);

    if (!file) return;

    if (!file.name.toLowerCase().endsWith('.pdf')) {
      this.fileError.set('Solo se permiten archivos con extensión .pdf');
      return;
    }
    if (file.type !== 'application/pdf') {
      this.fileError.set('El archivo debe ser un PDF válido');
      return;
    }
    if (file.size > MAX_FILE_SIZE_MB * 1024 * 1024) {
      this.fileError.set(`El archivo no puede superar los ${MAX_FILE_SIZE_MB} MB`);
      return;
    }

    this.selectedFile.set(file);
    this.fileNameEdited.set(false);
    this.fileName.set(this.buildSuggested(file));
  }

  clearFile(): void {
    this.selectedFile.set(null);
    this.fileError.set(null);
    this.fileName.set('');
    this.fileNameEdited.set(false);
  }

  private buildSuggested(file: File): string {
    const practitioner = this.practitioners().find(
      p => p.id === this.form.get('practitionerId')?.value
    );
    const docType = this.documentTypes().find(
      t => t.id === this.form.get('documentTypeId')?.value
    );
    return buildSuggestedFileName(file, docType?.name, practitioner?.nombreCompleto);
  }

  onFileNameChange(event: Event): void {
    this.fileName.set((event.target as HTMLInputElement).value);
    this.fileNameEdited.set(true);
  }

  regenerateName(): void {
    const file = this.selectedFile();
    if (!file) return;
    this.fileNameEdited.set(false);
    this.fileName.set(this.buildSuggested(file));
  }

  submit(): void {
    this.errorMessage = null;
    this.fileError.set(null);

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const file = this.selectedFile();

    if (!this.isEditMode && !file) {
      this.fileError.set('Debes seleccionar un archivo PDF');
      return;
    }

    this.saving.set(true);

    if (!this.isEditMode) {
      const raw = this.form.getRawValue();
      const renamed = renamePdfFile(file!, this.fileName());
      this.documentService.upload(
        raw.practitionerId!,
        raw.documentTypeId!,
        renamed
      ).subscribe({
        next: () => {
          this.saving.set(false);
          this.router.navigate(['/staff/practitioner-documents']);
        },
        error: err => {
          console.error(err);
          this.saving.set(false);
          this.errorMessage = err?.error?.message || 'No se pudo subir el documento.';
        }
      });
      return;
    }

    const documentId = this.documentId!;

    if (file) {
      const renamed = renamePdfFile(file, this.fileName());
      const active = this.form.get('active')!.value ?? true;
      this.documentService.replaceFile(documentId, renamed, active).subscribe({
        next: () => {
          this.saving.set(false);
          this.router.navigate(['/staff/practitioner-documents']);
        },
        error: err => {
          console.error(err);
          this.saving.set(false);
          this.errorMessage = err?.error?.message || 'No se pudo reemplazar el archivo.';
        }
      });
      return;
    }

    const active = this.form.get('active')!.value ?? true;
    this.updateActive(documentId, active);
  }

  private updateActive(id: string, active: boolean): void {
    const raw = this.form.getRawValue();
    const payload: any = {
      practitionerId: raw.practitionerId,
      documentTypeId: raw.documentTypeId,
      name: this.existingFileName(),
      fileUrl: this.existingFileUrl(),
      active
    };
    this.documentService.update(id, payload).subscribe({
      next: () => {
        this.saving.set(false);
        this.router.navigate(['/staff/practitioner-documents']);
      },
      error: err => {
        console.error(err);
        this.saving.set(false);
        this.errorMessage = err?.error?.message || 'No se pudo actualizar el documento.';
      }
    });
  }

  cancel(): void { this.router.navigate(['/staff/practitioner-documents']); }

  hasError(field: string): boolean {
    const control = this.form.get(field);
    return !!control && control.invalid && (control.dirty || control.touched);
  }

  practitionerLabel(p: Practitioner): string {
    return p.nombreCompleto ?? p.id;
  }
}