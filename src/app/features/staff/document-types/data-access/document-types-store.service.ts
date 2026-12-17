import { Injectable, computed, inject, signal } from '@angular/core';
import { httpResource } from '@angular/common/http';

import { environment } from '@env';
import { DocumentTypesApiService } from './document-types-api.service';
import { DocumentType, DocumentTypeDTO, DocumentTypePayload } from './document-type.model';
import { toDocumentTypeModel } from '../util/document-type.mapper';
import { filterDocumentTypes } from '../util/document-type-filter.util';

@Injectable()
export class DocumentTypesStore {
  private api = inject(DocumentTypesApiService);

  private readonly resource = httpResource<DocumentTypeDTO[]>(() => ({
    url: `${environment.apiUrl}/tipos-documentos`
  }));

  readonly search = signal('');
  readonly statusFilter = signal<string>('ALL');
  readonly currentPage = signal(1);
  readonly pageSize = signal(10);

  readonly documentTypes = computed<DocumentType[]>(() => {
    if (!this.resource.hasValue()) return [];
    return this.resource.value().map(toDocumentTypeModel);
  });

  readonly loading = computed(() => this.resource.isLoading());

  readonly error = computed(() => {
    if (!this.resource.error()) return null;
    return this.resource.statusCode() === 403
      ? 'No tienes permisos para ver tipos de documentos.'
      : 'No se pudieron cargar los tipos de documentos.';
  });

  readonly filtered = computed(() =>
    filterDocumentTypes(this.documentTypes(), this.search(), this.statusFilter())
  );

  readonly totalItems = computed(() => this.filtered().length);

  reload(): void {
    this.resource.reload();
  }

  async create(payload: DocumentTypePayload): Promise<DocumentType> {
    const created = await this.api.create(payload);
    this.resource.reload();
    return created;
  }

  async update(id: string, payload: DocumentTypePayload): Promise<DocumentType> {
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