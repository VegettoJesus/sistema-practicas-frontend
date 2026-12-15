import { Injectable, computed, inject, signal } from '@angular/core';
import { PractitionerDocumentsApiService } from './practitioner-documents-api.service';
import { PractitionerDocument } from './practitioner-document.model';
import { filterDocuments } from '../util/practitioner-document-filter.util';

@Injectable()
export class PractitionerDocumentsStore {
  private api = inject(PractitionerDocumentsApiService);

  private readonly _documents = signal<PractitionerDocument[]>([]);
  private readonly _loading = signal(false);
  private readonly _error = signal<string | null>(null);

  readonly documents = this._documents.asReadonly();
  readonly loading = this._loading.asReadonly();
  readonly error = this._error.asReadonly();

  readonly search = signal('');
  readonly statusFilter = signal<string>('ALL');
  readonly currentPage = signal(1);
  readonly pageSize = signal(10);

  readonly filtered = computed(() =>
    filterDocuments(this._documents(), this.search(), this.statusFilter())
  );

  load(): void {
    this._loading.set(true);
    this._error.set(null);
    this.api.list().subscribe({
      next: data => { this._documents.set(data); this._loading.set(false); },
      error: err => {
        console.error(err);
        this._error.set(
          err?.status === 403
            ? 'No tienes permisos para ver documentos.'
            : 'No se pudieron cargar los documentos.'
        );
        this._loading.set(false);
      }
    });
  }

  remove(id: string) { return this.api.remove(id); }

  approve(id: string) { return this.api.approve(id); }

  reject(id: string, comment: string) { return this.api.reject(id, comment); }

  markInactive(id: string): void {
    this._documents.update(list =>
      list.map(x => x.id === id ? { ...x, active: false } : x)
    );
    const maxPage = Math.max(1, Math.ceil(this.filtered().length / this.pageSize()));
    if (this.currentPage() > maxPage) this.currentPage.set(maxPage);
  }

  updateItem(updated: PractitionerDocument): void {
    this._documents.update(list =>
      list.map(x => x.id === updated.id ? updated : x)
    );
  }

  setSearch(v: string): void { this.search.set(v); this.currentPage.set(1); }
  setStatus(v: string): void { this.statusFilter.set(v); this.currentPage.set(1); }
  setPage(p: number): void { this.currentPage.set(p); }
  setPageSize(s: number): void { this.pageSize.set(s); this.currentPage.set(1); }
}