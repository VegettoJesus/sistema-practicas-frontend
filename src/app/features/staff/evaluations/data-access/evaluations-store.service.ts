import { Injectable, computed, inject, signal } from '@angular/core';
import { httpResource } from '@angular/common/http';

import { environment } from '@env';
import { EvaluationsApiService } from './evaluations-api.service';
import { Evaluation, EvaluationDTO, EvaluationPayload } from './evaluation.model';
import { toEvaluationModel } from '../util/evaluation.mapper';
import { filterEvaluations } from '../util/evaluation-filter.util';

@Injectable()
export class EvaluationsStore {
  private api = inject(EvaluationsApiService);

  private readonly resource = httpResource<EvaluationDTO[]>(() => ({
    url: `${environment.apiUrl}/evaluaciones`
  }));

  readonly search = signal('');
  readonly statusFilter = signal<string>('ALL');
  readonly currentPage = signal(1);
  readonly pageSize = signal(10);

  readonly evaluations = computed<Evaluation[]>(() => {
    if (!this.resource.hasValue()) return [];
    return this.resource.value().map(toEvaluationModel);
  });

  readonly loading = computed(() => this.resource.isLoading());

  readonly error = computed(() => {
    if (!this.resource.error()) return null;
    return this.resource.statusCode() === 403
      ? 'No tienes permisos para ver las evaluaciones.'
      : 'No se pudieron cargar las evaluaciones.';
  });

  readonly filtered = computed(() =>
    filterEvaluations(this.evaluations(), this.search(), this.statusFilter())
  );

  readonly totalItems = computed(() => this.filtered().length);

  reload(): void {
    this.resource.reload();
  }

  async create(payload: EvaluationPayload): Promise<Evaluation> {
    const created = await this.api.create(payload);
    this.resource.reload();
    return created;
  }

  async update(id: string, payload: EvaluationPayload): Promise<Evaluation> {
    const updated = await this.api.update(id, payload);
    this.resource.reload();
    return updated;
  }

  async remove(id: string): Promise<void> {
    await this.api.remove(id);
    this.resource.reload();
  }

  setSearch(v: string): void { this.search.set(v); this.currentPage.set(1); }
  setStatus(v: string): void { this.statusFilter.set(v); this.currentPage.set(1); }
  setPageEvent(e: { page: number; pageSize: number }): void {
    this.pageSize.set(e.pageSize);
    this.currentPage.set(e.page);
  }
  setPageSize(s: number): void { this.pageSize.set(s); this.currentPage.set(1); }
}