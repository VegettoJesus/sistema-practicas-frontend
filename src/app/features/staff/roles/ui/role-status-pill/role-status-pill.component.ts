import { Component, input } from '@angular/core';

@Component({
  selector: 'app-role-status-pill',
  standalone: true,
  template: `
    <span class="status-pill" [class.status-protected]="isProtected()" [class.status-custom]="!isProtected()">
      @if (isProtected()) {
        <i class="bi bi-lock-fill"></i> Sistema
      } @else {
        Personalizado
      }
    </span>
  `,
  styles: [`
    .status-pill {
      display: inline-flex; align-items: center; gap: 4px;
      padding: 5px 12px; border-radius: 999px;
      font-size: 0.75rem; font-weight: 700;
    }
    .status-protected { background: rgba(99,102,241,.12); color: #6366f1; }
    .status-custom    { background: rgba(16,185,129,.12); color: #10b981; }
  `]
})
export class RoleStatusPillComponent {
  readonly isProtected = input.required<boolean>();
}