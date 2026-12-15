import { Component, input } from '@angular/core';

@Component({
  selector: 'app-criterion-area-badge',
  standalone: true,
  template: `
    @if (areaName()) {
      <span class="area-badge">
        <i class="bi bi-building"></i>
        {{ areaName() }}
      </span>
    } @else {
      <span class="area-badge area-badge-global">
        <i class="bi bi-globe2"></i>
        Todas las áreas
      </span>
    }
  `,
  styles: [`
    .area-badge {
      display: inline-flex; align-items: center; gap: 4px;
      padding: 4px 10px; border-radius: 8px;
      background: rgba(99,102,241,.08);
      color: #6366f1;
      font-size: 0.72rem; font-weight: 700;
    }
  `]
})
export class CriterionAreaBadgeComponent {
  readonly areaName = input<string | undefined>();
}