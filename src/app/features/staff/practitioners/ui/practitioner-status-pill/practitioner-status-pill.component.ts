import { Component, computed, input } from '@angular/core';
import { practitionerStatusClass } from '../../util/practitioner-status.util';

@Component({
  selector: 'app-practitioner-status-pill',
  standalone: true,
  template: `
    <span class="status-pill" [class]="statusClass()">
      {{ status() ?? '—' }}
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
    .status-retired  { background: rgba(239,68,68,.12);   color: #ef4444; }
  `]
})
export class PractitionerStatusPillComponent {
  readonly status = input<string | undefined>();
  readonly statusClass = computed(() => practitionerStatusClass(this.status()));
}