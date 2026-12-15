import { Injectable, computed, inject, signal } from '@angular/core';
import { DocumentTypesApiService } from './document-types-api.service';
import { DocumentType } from './document-type.model';
import { filterDocumentTypes } from '../util/document-type-filter.util';

@Injectable()
export class DocumentTypesStore {
  private api = inject(DocumentTypesApiService);

  private readonly _list = signal<DocumentType[]>([]);
  private readonly _loading = signal(false);
  private readonly _error = signal<string | null>(null);

  readonly documentTypes = this._list.asReadonly();
  readonly loading = this._loading.asReadonly();
  readonly error = this._error.asReadonly();

  readonly search = signal('');
  readonly statusFilter = signal<string>('ALL');
  readonly currentPage = signal(1);
  readonly pageSize = signal(10);

  readonly filtered = computed(() =>
    filterDocumentTypes(this._list(), this.search(), this.statusFilter())
  );

  load(): void {
    this._loading.set(true);
    this._error.set(null);
    this.api.list().subscribe({
      next: data => { this._list.set(data); this._loading.set(false); },
      error: err => {
        console.error(err);
        this._error.set(
          err?.status === 403
            ? 'No tienes permisos para ver tipos de documentos.'
            : 'No se pudieron cargar los tipos de documentos.'
        );
        this._loading.set(false);
      }
    });
  }

  remove(id: string) { return this.api.remove(id); }

  markInactive(id: string): void {
    this._list.update(list =>
      list.map(x => x.id === id ? { ...x, active: false } : x)
    );
  }

  setSearch(v: string): void { this.search.set(v); this.currentPage.set(1); }
  setStatus(v: string): void { this.statusFilter.set(v); this.currentPage.set(1); }
  setPage(p: number): void { this.currentPage.set(p); }
  setPageSize(s: number): void { this.pageSize.set(s); this.currentPage.set(1); }
}