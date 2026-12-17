import { Injectable, computed, inject, signal } from '@angular/core';
import { httpResource } from '@angular/common/http';

import { environment } from '@env';
import { PractitionerDocumentsApiService } from './practitioner-documents-api.service';
import { PractitionerDocument, PractitionerDocumentDTO } from './practitioner-document.model';
import { toDocumentModel } from '../util/practitioner-document.mapper';
import { filterDocuments } from '../util/practitioner-document-filter.util';

@Injectable()
export class PractitionerDocumentsStore {
  private api = inject(PractitionerDocumentsApiService);

  private readonly resource = httpResource<PractitionerDocumentDTO[]>(() => ({
    url: `${environment.apiUrl}/documentos-practicante`
  }));

  readonly search = signal('');
  readonly statusFilter = signal<string>('ALL');
  readonly currentPage = signal(1);
  readonly pageSize = signal(10);

  readonly documents = computed<PractitionerDocument[]>(() => {
    if (!this.resource.hasValue()) return [];
    return this.resource.value().map(toDocumentModel);
  });

  readonly loading = computed(() => this.resource.isLoading());

  readonly error = computed(() => {
    if (!this.resource.error()) return null;
    return this.resource.statusCode() === 403
      ? 'No tienes permisos para ver documentos.'
      : 'No se pudieron cargar los documentos.';
  });

  readonly filtered = computed(() =>
    filterDocuments(this.documents(), this.search(), this.statusFilter())
  );

  readonly totalItems = computed(() => this.filtered().length);

  reload(): void {
    this.resource.reload();
  }

  async approve(id: string): Promise<PractitionerDocument> {
    const updated = await this.api.approve(id);
    this.resource.reload();
    return updated;
  }

  async reject(id: string, comment: string): Promise<PractitionerDocument> {
    const updated = await this.api.reject(id, comment);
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