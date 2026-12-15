import { Injectable, computed, inject, signal } from '@angular/core';
import { EvaluationsApiService } from './evaluations-api.service';
import { Evaluation } from './evaluation.model';
import { filterEvaluations } from '../util/evaluation-filter.util';

@Injectable()  
export class EvaluationsStore {
  private api = inject(EvaluationsApiService);

  private readonly _evaluations = signal<Evaluation[]>([]);
  private readonly _loading = signal(false);
  private readonly _error = signal<string | null>(null);

  readonly evaluations = this._evaluations.asReadonly();
  readonly loading = this._loading.asReadonly();
  readonly error = this._error.asReadonly();

  readonly search = signal('');
  readonly statusFilter = signal<string>('ALL');
  readonly currentPage = signal(1);
  readonly pageSize = signal(10);

  readonly filtered = computed(() =>
    filterEvaluations(this._evaluations(), this.search(), this.statusFilter())
  );

  readonly totalItems = computed(() => this.filtered().length);

  load(): void {
    this._loading.set(true);
    this._error.set(null);

    this.api.list().subscribe({
      next: data => {
        this._evaluations.set(data);
        this._loading.set(false);
      },
      error: err => {
        console.error(err);
        this._error.set('No se pudieron cargar las evaluaciones.');
        this._loading.set(false);
      }
    });
  }

  remove(id: string) {
    return this.api.remove(id);
  }

  markRemoved(id: string): void {
    this._evaluations.update(list => list.filter(x => x.id !== id));
  }

  setSearch(v: string): void { this.search.set(v); this.currentPage.set(1); }
  setStatus(v: string): void { this.statusFilter.set(v); this.currentPage.set(1); }
  setPage(p: number): void { this.currentPage.set(p); }
  setPageSize(s: number): void { this.pageSize.set(s); this.currentPage.set(1); }
}