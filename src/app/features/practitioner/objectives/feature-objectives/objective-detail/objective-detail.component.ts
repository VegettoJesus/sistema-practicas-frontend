import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';

import { ObjectivesApiService } from '../../data-access/objectives-api.service';
import { ObjectivesStore } from '../../data-access/objectives-store.service';   
import { Objective, ChecklistItem, ObjectiveFile } from '../../data-access/objective.model';
import { ObjectiveStatusPillComponent } from '../../ui';
import { TimeAgoPipe } from '@shared/util';

@Component({
  selector: 'app-practitioner-objective-detail',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, ObjectiveStatusPillComponent, TimeAgoPipe],
  templateUrl: './objective-detail.component.html',
  styleUrl: './objective-detail.component.scss'
})
export class ObjectiveDetailComponent implements OnInit {
  private route  = inject(ActivatedRoute);
  private api    = inject(ObjectivesApiService);   
  private store  = inject(ObjectivesStore);        

  objectiveId: string | null = null;
  objective   = signal<Objective | null>(null);
  loading     = signal(true);
  errorMessage = signal<string | null>(null);

  togglingChecklistId = signal<string | null>(null);
  uploadingFile = signal(false);
  commentText = signal('');
  postingComment = signal(false);

  ngOnInit(): void {
    this.objectiveId = this.route.snapshot.paramMap.get('id');
    if (this.objectiveId) this.load();
  }

  async load(): Promise<void> {
    if (!this.objectiveId) return;
    this.loading.set(true);
    this.errorMessage.set(null);
    try {
      this.objective.set(await this.api.getById(this.objectiveId));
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
      this.errorMessage.set(err?.error?.message || 'No se pudo actualizar.');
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

  fileUrl(file: ObjectiveFile): string { return this.api.publicFileUrl(file.url); }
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
      this.errorMessage.set(err?.error?.message || 'No se pudo enviar.');
    } finally {
      this.postingComment.set(false);
    }
  }

  initials(name?: string): string {
    if (!name) return '?';
    return name.split(' ').filter(Boolean).slice(0, 2).map(n => n[0].toUpperCase()).join('');
  }

  daysLeft(dueDate?: string): string {
    if (!dueDate) return 'Sin fecha';
    const due = new Date(dueDate).getTime();
    const diff = Math.ceil((due - Date.now()) / (1000 * 60 * 60 * 24));
    if (diff < 0) return `Vencido hace ${Math.abs(diff)} días`;
    if (diff === 0) return 'Vence hoy';
    if (diff === 1) return 'Vence mañana';
    return `${diff} días restantes`;
  }
}