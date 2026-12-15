import { Component, computed, input } from '@angular/core';
import { Justification } from '../../data-access/justification.model';
import { justificationStatusColor, justificationStatusLabel } from '../../util/justification.util';

@Component({
  selector: 'app-justification-status-badge',
  standalone: true,
  template: `
    @if (justification(); as j) {
      <span class="status-pill" [class]="'status-' + accent()">
        {{ label() }}
      </span>
    } @else {
      <span class="text-muted small">—</span>
    }
  `,
  styles: [`
    .status-pill {
      display: inline-flex;
      padding: 5px 12px;
      border-radius: 999px;
      font-size: 0.75rem;
      font-weight: 700;
      text-transform: capitalize;
    }
    .status-success  { background: rgba(16,185,129,.12);  color: #10b981; }
    .status-warning  { background: rgba(245,158,11,.12);  color: #f59e0b; }
    .status-danger   { background: rgba(239,68,68,.12);   color: #ef4444; }
    .status-inactive { background: rgba(100,116,139,.12); color: #64748b; }
  `]
})
export class JustificationStatusBadgeComponent {
  readonly justification = input<Justification | undefined>();
  readonly label = computed(() => justificationStatusLabel(this.justification()?.status ?? ''));
  readonly accent = computed(() => justificationStatusColor(this.justification()?.status ?? ''));
}