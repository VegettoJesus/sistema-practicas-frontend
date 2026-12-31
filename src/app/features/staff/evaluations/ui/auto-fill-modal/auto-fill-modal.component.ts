import { Component, OnInit, inject, input, output, signal } from '@angular/core';
import { CommonModule, DatePipe, DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { environment } from '@env';

import { Criterion } from '@staff/criteria';

interface ObjetivoItem {
  id: string;
  titulo: string;
  fechaLimite?: string;
  calificacion: number;
  estado: string;
}

interface ObjetivoPreview {
  cantidad: number;
  promedio: number;
  objetivos: ObjetivoItem[];
}

interface AsistenciaPreview {
  totalRegistros: number;
  presentes: number;
  tardes: number;
  justificados: number;
  faltas: number;
  notaCalculada: number;
}

@Component({
  selector: 'app-auto-fill-modal',
  standalone: true,
  imports: [CommonModule, FormsModule, DatePipe, DecimalPipe],
  template: `
    <div class="modal-backdrop" (click)="cancelled.emit()">
      <div class="modal-card" (click)="$event.stopPropagation()">

        <header class="modal-header">
          <div class="modal-header-left">
            <div class="modal-icon"><i class="bi bi-stars"></i></div>
            <div>
              <h2 class="modal-title">
                Auto-calcular: {{ criterion().name }}
              </h2>
              <p class="modal-subtitle">
                @if (criterion().autoFillSource === 'OBJECTIVES') {
                  Calcula el promedio de los objetivos completados
                } @else {
                  Calcula la nota desde las asistencias del rango
                }
              </p>
            </div>
          </div>
          <button type="button" class="modal-close" (click)="cancelled.emit()">
            <i class="bi bi-x-lg"></i>
          </button>
        </header>

        <!-- RANGO DE FECHAS -->
        <div class="range-row">
          <div class="range-field">
            <label>Desde</label>
            <input type="date" class="form-input"
                   [ngModel]="desde()" (ngModelChange)="setDesde($event)" />
          </div>
          <div class="range-field">
            <label>Hasta</label>
            <input type="date" class="form-input"
                   [ngModel]="hasta()" (ngModelChange)="setHasta($event)" />
          </div>
          <button type="button" class="btn-refresh"
                  (click)="reload()"
                  [disabled]="loading()">
            @if (loading()) {
              <span class="spinner-xs"></span>
            } @else {
              <i class="bi bi-arrow-clockwise"></i>
            }
            Actualizar
          </button>
        </div>

        @if (errorMsg()) {
          <div class="alert-error">
            <i class="bi bi-exclamation-triangle"></i> {{ errorMsg() }}
          </div>
        }

        @if (loading()) {
          <div class="loading-block">
            <div class="spinner"></div>
            <p>Calculando...</p>
          </div>
        } @else {

          @if (criterion().autoFillSource === 'OBJECTIVES' && objetivoPreview(); as prev) {

            @if (prev.objetivos.length === 0) {
              <div class="empty-block">
                <i class="bi bi-flag"></i>
                <h4>Sin objetivos elegibles</h4>
                <p>No hay objetivos completados y calificados en este rango.</p>
              </div>
            } @else {
              <div class="list-header">
                <span>{{ prev.objetivos.length }} objetivo(s) en el rango</span>
                <span class="list-hint">
                  Desmarca los que no quieras incluir
                </span>
              </div>

              <div class="items-list">
                @for (o of prev.objetivos; track o.id) {
                  <label class="item-row" [class.unchecked]="!isSelected(o.id)">
                    <input type="checkbox"
                           [checked]="isSelected(o.id)"
                           (change)="toggleSelection(o.id)" />
                    <div class="item-info">
                      <div class="item-title">{{ o.titulo }}</div>
                      <div class="item-meta">
                        @if (o.fechaLimite) {
                          <i class="bi bi-calendar-x"></i>
                          {{ o.fechaLimite | date:'dd/MM/yyyy' }}
                        }
                      </div>
                    </div>
                    <div class="item-score">
                      <span class="score-value">{{ o.calificacion | number:'1.0-2' }}</span>
                      <span class="score-max">/ 20</span>
                    </div>
                  </label>
                }
              </div>

              <div class="summary-bar">
                <div>
                  <span class="summary-label">Promedio de los seleccionados</span>
                </div>
                <div class="summary-value">
                  {{ computedAverage() | number:'1.0-2' }}
                  <small>/ 20</small>
                </div>
              </div>
            }
          }

          @if (criterion().autoFillSource === 'ATTENDANCE' && asistenciaPreview(); as prev) {

            @if (prev.totalRegistros === 0) {
              <div class="empty-block">
                <i class="bi bi-calendar-x"></i>
                <h4>Sin registros de asistencia</h4>
                <p>No hay asistencias registradas en este rango.</p>
              </div>
            } @else {
              <div class="stats-row">
                <div class="stat-box stat-presente">
                  <div class="stat-num">{{ prev.presentes }}</div>
                  <div class="stat-label">Presente</div>
                  <div class="stat-pts">× 20</div>
                </div>
                <div class="stat-box stat-tarde">
                  <div class="stat-num">{{ prev.tardes }}</div>
                  <div class="stat-label">Tarde</div>
                  <div class="stat-pts">× 15</div>
                </div>
                <div class="stat-box stat-justificado">
                  <div class="stat-num">{{ prev.justificados }}</div>
                  <div class="stat-label">Justificado</div>
                  <div class="stat-pts">× 20</div>
                </div>
                <div class="stat-box stat-falta">
                  <div class="stat-num">{{ prev.faltas }}</div>
                  <div class="stat-label">Falta</div>
                  <div class="stat-pts">× 0</div>
                </div>
              </div>

              <div class="formula-box">
                <div class="formula">
                  <strong>Fórmula:</strong>
                  ({{ prev.presentes }}×20 + {{ prev.tardes }}×15 +
                  {{ prev.justificados }}×20 + {{ prev.faltas }}×0)
                  ÷ {{ prev.totalRegistros }}
                </div>
                <div class="formula-result">
                  = {{ prev.notaCalculada | number:'1.0-2' }} / 20
                </div>
              </div>

              <div class="summary-bar">
                <div>
                  <span class="summary-label">Nota calculada</span>
                </div>
                <div class="summary-value">
                  {{ prev.notaCalculada | number:'1.0-2' }}
                  <small>/ 20</small>
                </div>
              </div>
            }
          }
        }

        <footer class="modal-footer">
          <button type="button" class="btn-secondary-modern" (click)="cancelled.emit()">
            Cancelar
          </button>
          <button type="button" class="btn-primary-modern"
                  [disabled]="!canApply()"
                  (click)="apply()">
            <i class="bi bi-check2"></i>
            Aplicar {{ computedScore() | number:'1.0-2' }}
          </button>
        </footer>
      </div>
    </div>
  `,
  styleUrl: './auto-fill-modal.component.scss'
})
export class AutoFillModalComponent implements OnInit {
  private http = inject(HttpClient);

  readonly criterion = input.required<Criterion>();
  readonly practitionerId = input.required<string>();
  readonly defaultDesde = input<string | null>(null);
  readonly defaultHasta = input<string | null>(null);

  readonly applied = output<number>();
  readonly cancelled = output<void>();

  desde = signal<string | null>(null);
  hasta = signal<string | null>(null);
  loading = signal(false);
  errorMsg = signal<string | null>(null);

  objetivoPreview = signal<ObjetivoPreview | null>(null);
  asistenciaPreview = signal<AsistenciaPreview | null>(null);

  selectedIds = signal<Set<string>>(new Set());

  ngOnInit(): void {
    this.desde.set(this.defaultDesde());
    this.hasta.set(this.defaultHasta());
    this.reload();
  }

  setDesde(v: string | null): void { this.desde.set(v); }
  setHasta(v: string | null): void { this.hasta.set(v); }

  reload(): void {
    const c = this.criterion();
    if (!c.autoFillSource) return;
    this.loading.set(true);
    this.errorMsg.set(null);

    if (c.autoFillSource === 'OBJECTIVES') {
      this.loadObjectives();
    } else {
      this.loadAttendance();
    }
  }

  private async loadObjectives(): Promise<void> {
    try {
      const params: any = {};
      if (this.desde()) params['desde'] = this.desde();
      if (this.hasta()) params['hasta'] = this.hasta();
      const url = `${environment.apiUrl}/objetivos/preview/practicante/${this.practitionerId()}`;
      const res = await firstValueFrom(this.http.get<ObjetivoPreview>(url, { params }));
      this.objetivoPreview.set(res);
      this.selectedIds.set(new Set(res.objetivos.map(o => o.id)));
    } catch (err: any) {
      this.errorMsg.set(err?.error?.message || 'No se pudo calcular.');
    } finally {
      this.loading.set(false);
    }
  }

  private async loadAttendance(): Promise<void> {
    try {
      const d = this.desde();
      const h = this.hasta();
      if (!d || !h) {
        this.errorMsg.set('Debes indicar un rango de fechas.');
        this.loading.set(false);
        return;
      }
      const url = `${environment.apiUrl}/asistencias/preview/practicante/${this.practitionerId()}`;
      const res = await firstValueFrom(this.http.get<AsistenciaPreview>(url, {
        params: { desde: d, hasta: h }
      }));
      this.asistenciaPreview.set(res);
    } catch (err: any) {
      this.errorMsg.set(err?.error?.message || 'No se pudo calcular.');
    } finally {
      this.loading.set(false);
    }
  }

  isSelected(id: string): boolean { return this.selectedIds().has(id); }

  toggleSelection(id: string): void {
    this.selectedIds.update(set => {
      const next = new Set(set);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  }

  computedAverage(): number {
    const prev = this.objetivoPreview();
    if (!prev) return 0;
    const selected = prev.objetivos.filter(o => this.selectedIds().has(o.id));
    if (selected.length === 0) return 0;
    const sum = selected.reduce((s, o) => s + o.calificacion, 0);
    return Math.round((sum / selected.length) * 100) / 100;
  }

  computedScore(): number {
    const c = this.criterion();
    if (c.autoFillSource === 'OBJECTIVES') {
      return this.computedAverage();
    }
    return this.asistenciaPreview()?.notaCalculada ?? 0;
  }

  canApply(): boolean {
    const c = this.criterion();
    if (this.loading()) return false;
    if (c.autoFillSource === 'OBJECTIVES') {
      return this.selectedIds().size > 0;
    }
    return (this.asistenciaPreview()?.totalRegistros ?? 0) > 0;
  }

  apply(): void {
    if (!this.canApply()) return;
    this.applied.emit(this.computedScore());
  }
}