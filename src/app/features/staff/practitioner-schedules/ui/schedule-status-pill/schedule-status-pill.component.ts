import { Component, input } from '@angular/core';

@Component({
  selector: 'app-schedule-status-pill',
  standalone: true,
  template: `
    <span class="status-pill" [class.status-active]="active()" [class.status-inactive]="!active()">
      {{ active() ? 'Activo' : 'Inactivo' }}
    </span>
  `,
  styles: [`
    .status-pill {
      display: inline-flex; align-items: center;
      padding: 4px 10px; border-radius: 999px;
      font-size: 0.72rem; font-weight: 700; text-transform: capitalize;
    }
    .status-active   { background: rgba(16,185,129,.12); color: #10b981; }
    .status-inactive { background: rgba(100,116,139,.12); color: #64748b; }
  `]
})
export class ScheduleStatusPillComponent {
  readonly active = input.required<boolean>();
}