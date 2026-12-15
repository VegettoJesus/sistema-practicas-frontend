import { Component } from '@angular/core';

@Component({
  selector: 'app-current-period-badge',
  standalone: true,
  template: `
    <span class="current-badge">
      <i class="bi bi-star-fill"></i> Actual
    </span>
  `,
  styles: [`
    .current-badge {
      display: inline-flex; align-items: center; gap: 3px;
      padding: 2px 8px; border-radius: 999px;
      background: rgba(16,185,129,.12);
      color: #10b981;
      font-size: 0.65rem; font-weight: 700;
      text-transform: uppercase; letter-spacing: 0.3px;
    }
    .current-badge i { font-size: 0.6rem; }
  `]
})
export class CurrentPeriodBadgeComponent {}