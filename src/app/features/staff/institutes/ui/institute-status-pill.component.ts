import { Component, input } from '@angular/core';

@Component({
  selector: 'app-institute-status-pill',
  standalone: true,
  template: `
    <span class="status-pill" [class.status-active]="active()" [class.status-inactive]="!active()">
      {{ active() ? 'Activo' : 'Inactivo' }}
    </span>
  `,
  styles: [`
    .status-pill {
      display: inline-flex; align-items: center; gap: 4px;
      padding: 5px 12px; border-radius: 999px;
      font-size: 0.75rem; font-weight: 700;
      letter-spacing: 0.2px; text-transform: capitalize;
    }
    .status-active   { background: rgba(16,185,129,.12); color: #10b981; }
    .status-inactive { background: rgba(100,116,139,.12); color: #64748b; }
  `]
})
export class InstituteStatusPillComponent {
  readonly active = input.required<boolean>();
}