import { Injectable, computed, inject, signal } from '@angular/core';
import { httpResource } from '@angular/common/http';
import { environment } from '@env';

import { ObjectivesApiService } from './objectives-api.service';
import {
  Objective, ObjectiveDTO, ObjectiveStatus,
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

  readonly objectives = computed<Objective[]>(() => {
    if (!this.resource.hasValue()) return [];
    return this.resource.value().map(toObjectiveModel);
  });

  readonly loading = computed(() => this.resource.isLoading());

  readonly error = computed(() => {
    if (!this.resource.error()) return null;
    return this.resource.statusCode() === 403
      ? 'No tienes permisos para ver objetivos.'
      : 'No se pudieron cargar tus objetivos.';
  });

  readonly filtered = computed(() =>
    filterObjectives(this.objectives(), this.search(), this.statusFilter(), 'ALL')
  );

  readonly stats = computed(() => {
    const list = this.objectives();
    return {
      total: list.length,
      inProgress: list.filter(o => o.status === 'EN_PROCESO' || o.status === 'INICIADO').length,
      inReview: list.filter(o => o.status === 'EN_REVISION').length,
      completed: list.filter(o => o.status === 'COMPLETADO').length
    };
  });

  async toggleChecklist(objetivoId: string, itemId: string, completed: boolean): Promise<Objective> {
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

  reload(): void { this.resource.reload(); }
  setSearch(v: string): void { this.search.set(v); }
  setStatus(v: 'ALL' | ObjectiveStatus): void { this.statusFilter.set(v); }
}