import { Component, HostListener, effect, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { finalize } from 'rxjs';

import { ConfirmDialogService } from '@shared/data-access';

import { JustificationDialogService } from '../../data-access/justification-dialog.service';
import { JustificationsApiService } from '../../data-access/justifications-api.service';
import { JUSTIFICATION_TYPES, JustificationType } from '../../data-access/justification.model';
import {
  justificationStatusLabel, justificationTypeLabel, justificationStatusColor
} from '../../util/justification.util';

const MAX_FILE_MB = 10;

@Component({
  selector: 'app-justification-dialog',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './justification-dialog.component.html',
  styleUrl: './justification-dialog.component.scss'
})
export class JustificationDialogComponent {
  private dialogService = inject(JustificationDialogService);
  private justificationService = inject(JustificationsApiService); 
  private confirmDialog = inject(ConfirmDialogService);
  private fb = inject(FormBuilder);

  readonly state = this.dialogService.state;

  saving = signal(false);
  approving = signal(false);
  fileError = signal<string | null>(null);
  errorMessage = signal<string | null>(null);

  selectedFile = signal<File | null>(null);
  isDragging = signal(false);

  types = JUSTIFICATION_TYPES;
  maxFileMb = MAX_FILE_MB;

  statusLabel = justificationStatusLabel;
  statusColor = justificationStatusColor;
  typeLabel = justificationTypeLabel;

  form = this.fb.group({
    type: ['ENFERMEDAD' as JustificationType, Validators.required],
    description: ['', [Validators.required, Validators.maxLength(500)]]
  });

  constructor() {
    effect(() => {
      const s = this.state();
      document.body.style.overflow = s ? 'hidden' : '';
      if (s) {
        this.selectedFile.set(null);
        this.fileError.set(null);
        this.errorMessage.set(null);
        this.form.reset({
          type: 'ENFERMEDAD',
          description: ''
        });
      }
    });
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    if (this.state()) this.dialogService.close();
  }

  onBackdropClick(e: MouseEvent): void {
    if (e.target === e.currentTarget) this.dialogService.close();
  }

  onFileSelected(e: Event): void {
    const input = e.target as HTMLInputElement;
    const file = input.files?.[0] ?? null;
    this.handleFile(file);
    input.value = '';
  }

  onFileDropped(e: DragEvent): void {
    e.preventDefault();
    this.isDragging.set(false);
    this.handleFile(e.dataTransfer?.files?.[0] ?? null);
  }

  onDragOver(e: DragEvent): void {
    e.preventDefault();
    this.isDragging.set(true);
  }

  onDragLeave(e: DragEvent): void {
    e.preventDefault();
    this.isDragging.set(false);
  }

  private handleFile(file: File | null): void {
    this.fileError.set(null);
    this.selectedFile.set(null);
    if (!file) return;

    if (!file.name.toLowerCase().endsWith('.pdf')) {
      this.fileError.set('Solo se permiten archivos .pdf');
      return;
    }
    if (file.type !== 'application/pdf') {
      this.fileError.set('El archivo debe ser un PDF válido');
      return;
    }
    if (file.size > MAX_FILE_MB * 1024 * 1024) {
      this.fileError.set(`El archivo no puede superar los ${MAX_FILE_MB} MB`);
      return;
    }
    this.selectedFile.set(file);
  }

  clearFile(): void {
    this.selectedFile.set(null);
    this.fileError.set(null);
  }

  formatSize(bytes: number): string {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  }

  submit(): void {
    const s = this.state();
    if (!s || this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const raw = this.form.getRawValue();
    this.saving.set(true);
    this.errorMessage.set(null);

    this.justificationService.upload(
      s.attendanceId,
      raw.type!,
      raw.description!,
      this.selectedFile()
    ).pipe(finalize(() => this.saving.set(false))).subscribe({
      next: () => this.dialogService.close(),
      error: err => {
        console.error(err);
        this.errorMessage.set(err?.error?.message || 'No se pudo crear la justificación.');
      }
    });
  }

  async approve(): Promise<void> {
    const s = this.state();
    if (!s?.existing) return;

    const ok = await this.confirmDialog.confirm({
      title: '¿Aprobar justificación?',
      message: 'La asistencia quedará marcada como JUSTIFICADO.',
      confirmText: 'Aprobar',
      variant: 'info'
    });
    if (!ok) return;

    this.approving.set(true);
    this.justificationService.approve(s.existing.id).pipe(
      finalize(() => this.approving.set(false))
    ).subscribe({
      next: () => this.dialogService.close(),
      error: err => {
        console.error(err);
        this.errorMessage.set(err?.error?.message || 'No se pudo aprobar.');
      }
    });
  }

  async reject(): Promise<void> {
    const s = this.state();
    if (!s?.existing) return;

    const reason = await this.confirmDialog.prompt({
      title: '¿Rechazar justificación?',
      message: 'Indica el motivo del rechazo.',
      confirmText: 'Rechazar',
      variant: 'danger',
      inputLabel: 'Motivo del rechazo',
      inputPlaceholder: 'Ej. El documento no es legible.',
      inputRequired: true
    });
    if (reason === null) return;

    this.approving.set(true);
    this.justificationService.reject(s.existing.id, reason).pipe(
      finalize(() => this.approving.set(false))
    ).subscribe({
      next: () => this.dialogService.close(),
      error: err => {
        console.error(err);
        this.errorMessage.set(err?.error?.message || 'No se pudo rechazar.');
      }
    });
  }

  async removeExisting(): Promise<void> {
    const s = this.state();
    if (!s?.existing) return;

    const ok = await this.confirmDialog.confirm({
      title: '¿Eliminar justificación?',
      message: 'La justificación será marcada como inactiva.',
      confirmText: 'Eliminar',
      variant: 'danger'
    });
    if (!ok) return;

    this.justificationService.remove(s.existing.id).subscribe({
      next: () => this.dialogService.close(),
      error: err => console.error(err)
    });
  }
}