import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

import { ObjectivesApiService } from '../../data-access/objectives-api.service';
import { ObjectivesStore } from '../../data-access/objectives-store.service';
import {
  Objective, ChecklistItem, ObjectiveFile, ObjectiveStatus
} from '../../data-access/objective.model';
import { ObjectiveStatusPillComponent } from '../../ui';
import { ConfirmDialogService } from '@shared/data-access';
import { TimeAgoPipe } from '@shared/util';
import { AuthService } from '@core/services/auth.service';

@Component({
  selector: 'app-objective-detail',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, ObjectiveStatusPillComponent, TimeAgoPipe],
  templateUrl: './objective-detail.component.html',
  styleUrl: './objective-detail.component.scss'
})
export class ObjectiveDetailComponent implements OnInit {
  private route   = inject(ActivatedRoute);
  private router  = inject(Router);
  private api     = inject(ObjectivesApiService);   
  private store   = inject(ObjectivesStore);         
  private confirm = inject(ConfirmDialogService);
  private auth    = inject(AuthService);

  objectiveId: string | null = null;
  objective = signal<Objective | null>(null);
  loading = signal(true);
  errorMessage = signal<string | null>(null);
  togglingChecklistId = signal<string | null>(null);
  uploadingFile = signal(false);
  commentText = signal('');
  postingComment = signal(false);
  showGradePanel = signal(false);
  gradeValue = signal<number | null>(null);
  gradeStatus = signal<ObjectiveStatus | ''>('');
  grading = signal(false);

  readonly roles = computed(() => this.auth.getRoles());
  readonly canGrade  = computed(() => {
    const r = this.roles();
    return r.includes('ROLE_ADMIN') || r.includes('ROLE_RRHH') || r.includes('ROLE_SUPERVISOR');
  });
  readonly canEdit   = this.canGrade;
  readonly canDelete = computed(() => this.roles().includes('ROLE_ADMIN'));

  ngOnInit(): void {
    this.objectiveId = this.route.snapshot.paramMap.get('id');
    if (this.objectiveId) this.load();
  }

  async load(): Promise<void> {
    if (!this.objectiveId) return;
    this.loading.set(true);
    this.errorMessage.set(null);
    try {
      const obj = await this.api.getById(this.objectiveId);
      this.objective.set(obj);
      this.gradeValue.set(obj.grade ?? null);
    } catch (err: any) {
      this.errorMessage.set(err?.error?.message || 'No se pudo cargar el objetivo.');
    } finally {
      this.loading.set(false);
    }
  }

  async toggleChecklist(item: ChecklistItem): Promise<void> {
    if (!this.objectiveId || this.togglingChecklistId()) return;
    this.togglingChecklistId.set(item.id);
    try {
      const updated = await this.store.toggleChecklist(
        this.objectiveId, item.id, !item.completed
      );
      this.objective.set(updated);
    } catch (err: any) {
      this.errorMessage.set(err?.error?.message || 'No se pudo actualizar el ítem.');
    } finally {
      this.togglingChecklistId.set(null);
    }
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (file) this.uploadFile(file);
    input.value = '';
  }

  async uploadFile(file: File): Promise<void> {
    if (!this.objectiveId) return;
    this.uploadingFile.set(true);
    try {
      await this.store.uploadFile(this.objectiveId, file); 
      await this.load();
    } catch (err: any) {
      this.errorMessage.set(err?.error?.message || 'No se pudo subir el archivo.');
    } finally {
      this.uploadingFile.set(false);
    }
  }

  onReplaceSelected(event: Event, file: ObjectiveFile): void {
    const input = event.target as HTMLInputElement;
    const newFile = input.files?.[0];
    if (newFile) this.replaceFile(file, newFile);
    input.value = '';
  }

  async replaceFile(file: ObjectiveFile, newFile: File): Promise<void> {
    if (!this.objectiveId) return;
    try {
      await this.store.replaceFile(this.objectiveId, file.id, newFile); 
      await this.load();
    } catch (err: any) {
      this.errorMessage.set(err?.error?.message || 'No se pudo reemplazar.');
    }
  }

  async deleteFile(file: ObjectiveFile): Promise<void> {
    if (!this.objectiveId) return;
    const ok = await this.confirm.confirm({
      title: '¿Eliminar archivo?',
      message: `Se eliminará "${file.name}" del objetivo.`,
      confirmText: 'Eliminar',
      variant: 'danger'
    });
    if (!ok) return;
    try {
      await this.store.deleteFile(this.objectiveId, file.id);  
      await this.load();
    } catch (err: any) {
      this.errorMessage.set(err?.error?.message || 'No se pudo eliminar.');
    }
  }

  fileUrl(file: ObjectiveFile): string { return this.api.publicFileUrl(file.url); }
  fileIcon(file: ObjectiveFile): string {
    return file.type?.toUpperCase() === 'PDF' ? 'bi-file-earmark-pdf' : 'bi-file-earmark-image';
  }
  isImage(file: ObjectiveFile): boolean {
    return file.type?.toUpperCase() === 'PNG' || file.type?.toUpperCase() === 'JPG';
  }

  async postComment(): Promise<void> {
    const content = this.commentText().trim();
    if (!content || !this.objectiveId) return;
    this.postingComment.set(true);
    try {
      await this.store.comment(this.objectiveId, content);  
      await this.load();
      this.commentText.set('');
    } catch (err: any) {
      this.errorMessage.set(err?.error?.message || 'No se pudo enviar el comentario.');
    } finally {
      this.postingComment.set(false);
    }
  }

  openGradePanel(): void {
    const obj = this.objective();
    if (obj) {
      this.gradeValue.set(obj.grade ?? null);
      this.gradeStatus.set('');
    }
    this.showGradePanel.set(true);
  }

  cancelGrade(): void { this.showGradePanel.set(false); }

  async submitGrade(): Promise<void> {
    if (!this.objectiveId) return;
    const g = this.gradeValue();
    if (g == null || g < 0 || g > 20) {
      this.errorMessage.set('La nota debe estar entre 0 y 20.');
      return;
    }
    this.grading.set(true);
    try {
      await this.store.grade(                                     
        this.objectiveId,
        g,
        this.gradeStatus() ? (this.gradeStatus() as ObjectiveStatus) : undefined
      );
      await this.load();
      this.showGradePanel.set(false);
    } catch (err: any) {
      this.errorMessage.set(err?.error?.message || 'No se pudo calificar.');
    } finally {
      this.grading.set(false);
    }
  }

  goToEdit(): void {
    if (this.objectiveId) this.router.navigate(['/staff/objectives', this.objectiveId, 'edit']);
  }

  async remove(): Promise<void> {
    if (!this.objectiveId) return;
    const obj = this.objective();
    if (!obj) return;
    const ok = await this.confirm.confirm({
      title: '¿Eliminar objetivo?',
      message: `El objetivo "${obj.title}" será marcado como inactivo.`,
      confirmText: 'Eliminar',
      variant: 'danger'
    });
    if (!ok) return;
    try {
      await this.api.remove(this.objectiveId);
      this.router.navigate(['/staff/objectives']);
    } catch (err: any) {
      this.errorMessage.set(err?.error?.message || 'No se pudo eliminar.');
    }
  }

  initials(name?: string): string {
    if (!name) return '?';
    return name.split(' ').filter(Boolean).slice(0, 2).map(n => n[0].toUpperCase()).join('');
  }

  statusLabel(s: ObjectiveStatus | ''): string {
    const map: Record<string, string> = {
      INICIADO: 'Iniciado', EN_PROCESO: 'En proceso',
      EN_REVISION: 'En revisión', COMPLETADO: 'Completado', CANCELADO: 'Cancelado'
    };
    return map[s] ?? '—';
  }
}