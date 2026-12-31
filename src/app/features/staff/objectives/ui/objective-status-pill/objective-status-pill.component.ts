import { Component, input } from '@angular/core';
import { NgClass } from '@angular/common';
import { ObjectiveStatus } from '../../data-access/objective.model';

@Component({
  selector: 'app-objective-status-pill',
  standalone: true,
  imports: [NgClass],
  template: `
    <span class="status-pill" [ngClass]="'status-' + status().toLowerCase()">
      <i class="bi" [ngClass]="iconClass()"></i>
      {{ label() }}
    </span>
  `,
  styles: [`
    .status-pill {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      padding: 5px 12px;
      border-radius: 999px;
      font-size: 0.72rem;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.3px;
      white-space: nowrap;
    }
    .status-iniciado    { background: rgba(100,116,139,.12); color: #64748b; }
    .status-en_proceso  { background: rgba(59,130,246,.12);  color: #2563eb; }
    .status-en_revision { background: rgba(245,158,11,.14);  color: #d97706; }
    .status-completado  { background: rgba(16,185,129,.12);  color: #059669; }
    .status-cancelado   { background: rgba(239,68,68,.12);   color: #dc2626; }
  `]
})
export class ObjectiveStatusPillComponent {
  readonly status = input.required<ObjectiveStatus>();

  label(): string {
    const map: Record<ObjectiveStatus, string> = {
      INICIADO: 'Iniciado',
      EN_PROCESO: 'En proceso',
      EN_REVISION: 'En revisión',
      COMPLETADO: 'Completado',
      CANCELADO: 'Cancelado'
    };
    return map[this.status()] ?? this.status();
  }

  iconClass(): string {
    const map: Record<ObjectiveStatus, string> = {
      INICIADO: 'bi-circle',
      EN_PROCESO: 'bi-arrow-repeat',
      EN_REVISION: 'bi-hourglass-split',
      COMPLETADO: 'bi-check-circle-fill',
      CANCELADO: 'bi-x-circle'
    };
    return map[this.status()] ?? 'bi-circle';
  }
}