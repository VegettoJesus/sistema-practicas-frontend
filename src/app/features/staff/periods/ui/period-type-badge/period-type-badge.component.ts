import { Component, computed, input } from '@angular/core';
import { periodTypeColor, periodTypeLabel } from '../../util/period-type.util';

@Component({
  selector: 'app-period-type-badge',
  standalone: true,
  template: `
    <span class="type-badge" [class]="'type-' + color()">
      {{ label() }}
    </span>
  `,
  styles: [`
    .type-badge {
      display: inline-flex; align-items: center;
      font-size: 0.7rem; font-weight: 700;
      padding: 5px 12px; border-radius: 999px;
      letter-spacing: 0.3px; text-transform: uppercase;
    }
    .type-blue    { background: rgba(59,130,246,.12);  color: #3b82f6; }
    .type-indigo  { background: rgba(99,102,241,.12);  color: #6366f1; }
    .type-purple  { background: rgba(139,92,246,.12);  color: #8b5cf6; }
    .type-emerald { background: rgba(16,185,129,.12);  color: #10b981; }
    .type-amber   { background: rgba(245,158,11,.12);  color: #f59e0b; }
    .type-gray    { background: rgba(100,116,139,.12); color: #64748b; }
  `]
})
export class PeriodTypeBadgeComponent {
  readonly type = input.required<string>();
  readonly label = computed(() => periodTypeLabel(this.type()));
  readonly color = computed(() => periodTypeColor(this.type()));
}