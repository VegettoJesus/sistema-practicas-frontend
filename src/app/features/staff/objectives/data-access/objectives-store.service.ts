import { Injectable, computed, inject, signal } from '@angular/core';
import { httpResource } from '@angular/common/http';
import { environment } from '@env';

import { ObjectivesApiService } from './objectives-api.service';
import {
  Objective, ObjectiveDTO, ObjectivePayload, ObjectiveStatus,
  ObjectiveFile, ObjectiveComment
} from './objective.model';
import { toObjectiveModel } from '../util/objective.mapper';
import { filterObjectives } from '../util/objective-filter.util';

@Injectable()
export class ObjectivesStore {
  private api = inject(ObjectivesApiService);

  private readonly resource = httpResource<ObjectiveDTO[]>(() => ({
    url: `${environment.apiUrl}/objetivos`
  }));

  readonly search = signal('');
  readonly statusFilter = signal<'ALL' | ObjectiveStatus>('ALL');
  readonly practitionerFilter = signal<string>('ALL');
  readonly currentPage = signal(1);
  readonly pageSize = signal(10);

  readonly objectives = computed<Objective[]>(() => {
    if (!this.resource.hasValue()) return [];
    return this.resource.value().map(toObjectiveModel);
  });

  readonly loading = computed(() => this.resource.isLoading());

  readonly error = computed(() => {
    if (!this.resource.error()) return null;
    return this.resource.statusCode() === 403
      ? 'No tienes permisos para ver objetivos.'
      : 'No se pudieron cargar los objetivos.';
  });

  readonly filtered = computed(() =>
    filterObjectives(
      this.objectives(),
      this.search(),
      this.statusFilter(),
      this.practitionerFilter()
    )
  );

  readonly practitioners = computed(() => {
    const map = new Map<string, string>();
    for (const o of this.objectives()) {
      if (!map.has(o.practitionerId)) {
        map.set(o.practitionerId, o.practitionerName ?? 'Practicante');
      }
    }
    return Array.from(map.entries()).map(([id, name]) => ({ id, name }));
  });

  async create(payload: ObjectivePayload): Promise<Objective> {
    const created = await this.api.create(payload);
    this.resource.reload();
    return created;
  }

  async update(id: string, payload: ObjectivePayload): Promise<Objective> {
    const updated = await this.api.update(id, payload);
    this.resource.reload();
    return updated;
  }

  async disable(o: Objective): Promise<void> {
    await this.api.remove(o.id);
    this.resource.reload();
  }

  async toggleChecklist(
    objetivoId: string, itemId: string, completed: boolean
  ): Promise<Objective> {
    const updated = await this.api.toggleChecklist(objetivoId, itemId, completed);
    this.resource.reload();
    return updated;
  }

  async comment(objetivoId: string, content: string): Promise<ObjectiveComment> {
    const created = await this.api.comment(objetivoId, content);
    this.resource.reload();
    return created;
  }

  async uploadFile(objetivoId: string, file: File): Promise<ObjectiveFile> {
    const uploaded = await this.api.uploadFile(objetivoId, file);
    this.resource.reload();
    return uploaded;
  }

  async replaceFile(
    objetivoId: string, archivoId: string, file: File
  ): Promise<ObjectiveFile> {
    const replaced = await this.api.replaceFile(objetivoId, archivoId, file);
    this.resource.reload();
    return replaced;
  }

  async deleteFile(objetivoId: string, archivoId: string): Promise<void> {
    await this.api.deleteFile(objetivoId, archivoId);
    this.resource.reload();
  }

  async grade(
    id: string, grade: number, status?: ObjectiveStatus
  ): Promise<Objective> {
    const updated = await this.api.grade(id, grade, status);
    this.resource.reload();
    return updated;
  }

  reload(): void { this.resource.reload(); }

  setSearch(v: string): void { this.search.set(v); this.currentPage.set(1); }
  setStatus(v: 'ALL' | ObjectiveStatus): void { this.statusFilter.set(v); this.currentPage.set(1); }
  setPractitioner(v: string): void { this.practitionerFilter.set(v); this.currentPage.set(1); }
  setPageEvent(e: { page: number; pageSize: number }): void {
    this.pageSize.set(e.pageSize);
    this.currentPage.set(e.page);
  }
}