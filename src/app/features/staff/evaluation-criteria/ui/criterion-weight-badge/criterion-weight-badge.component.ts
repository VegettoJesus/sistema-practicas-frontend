import { Component, computed, input } from '@angular/core';
import { formatWeight } from '@shared/util';

@Component({
  selector: 'app-criterion-weight-badge',
  standalone: true,
  template: `
    @if (weight() !== null && weight() !== undefined) {
      <span class="weight-badge">
        <i class="bi bi-percent"></i>
        {{ formatted() }}
      </span>
    } @else {
      <span class="group-badge">
        <i class="bi bi-folder"></i>
        Agrupación
      </span>
    }
  `,
  styles: [`
    .weight-badge {
      display: inline-flex; align-items: center; gap: 4px;
      padding: 4px 10px; border-radius: 8px;
      background: rgba(245,158,11,.12);
      color: #f59e0b;
      font-size: 0.75rem; font-weight: 700;
    }
    .weight-badge i { font-size: 0.65rem; }
    .group-badge {
      display: inline-flex; align-items: center; gap: 4px;
      padding: 4px 10px; border-radius: 8px;
      background: rgba(100,116,139,.12);
      color: #64748b;
      font-size: 0.72rem; font-weight: 700;
    }
    .group-badge i { font-size: 0.7rem; }
  `]
})
export class CriterionWeightBadgeComponent {
  readonly weight = input<number | null | undefined>();
  readonly formatted = computed(() => formatWeight(this.weight()));
}