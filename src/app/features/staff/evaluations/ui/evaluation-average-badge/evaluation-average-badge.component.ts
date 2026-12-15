import { Component, computed, input } from '@angular/core';
import { formatAverage } from '@shared/util';

@Component({
  selector: 'app-evaluation-average-badge',
  standalone: true,
  template: `<span class="average-badge">{{ formatted() }}</span>`,
  styles: [`
    .average-badge {
      display: inline-flex; align-items: center;
      padding: 4px 12px; border-radius: 8px;
      background: rgba(16,185,129,.12);
      color: #10b981;
      font-size: 0.85rem; font-weight: 800;
    }
  `]
})
export class EvaluationAverageBadgeComponent {
  readonly average = input<number | undefined>();
  readonly formatted = computed(() => formatAverage(this.average()));
}