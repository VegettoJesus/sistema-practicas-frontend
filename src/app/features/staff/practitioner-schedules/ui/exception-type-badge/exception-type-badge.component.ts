import { Component, computed, input } from '@angular/core';
import { exceptionTypeColor, exceptionTypeLabel } from '../../util/schedule-labels.util';

@Component({
  selector: 'app-exception-type-badge',
  standalone: true,
  template: `
    <span class="type-badge" [class]="'type-' + color()">
      {{ label() }}
    </span>
  `,
  styles: [`
    .type-badge {
      display: inline-flex; align-items: center;
      padding: 4px 10px; border-radius: 999px;
      font-size: 0.72rem; font-weight: 700;
      letter-spacing: 0.2px;
    }
    .type-emerald { background: rgba(16,185,129,.12); color: #10b981; }
    .type-blue    { background: rgba(59,130,246,.12); color: #3b82f6; }
    .type-purple  { background: rgba(139,92,246,.12); color: #8b5cf6; }
    .type-amber   { background: rgba(245,158,11,.12); color: #f59e0b; }
    .type-indigo  { background: rgba(99,102,241,.12); color: #6366f1; }
    .type-gray    { background: rgba(100,116,139,.12); color: #64748b; }
  `]
})
export class ExceptionTypeBadgeComponent {
  readonly type = input.required<string>();
  readonly label = computed(() => exceptionTypeLabel(this.type()));
  readonly color = computed(() => exceptionTypeColor(this.type()));
}