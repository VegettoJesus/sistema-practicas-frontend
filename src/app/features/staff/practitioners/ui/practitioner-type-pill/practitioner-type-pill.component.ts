import { Component, computed, input } from '@angular/core';
import { practitionerTypeLabel, practitionerTypeIsPro } from '../../util/practitioner-status.util';

@Component({
  selector: 'app-practitioner-type-pill',
  standalone: true,
  template: `
    @if (type()) {
      <span class="type-pill" [class.pro]="isPro()">
        {{ label() }}
      </span>
    } @else {
      <span class="text-muted small">—</span>
    }
  `,
  styles: [`
    .type-pill {
      display: inline-flex; align-items: center;
      padding: 4px 10px; border-radius: 999px;
      font-size: 0.7rem; font-weight: 700;
      background: rgba(99,102,241,.12);
      color: #6366f1;
    }
    .type-pill.pro {
      background: rgba(139,92,246,.12);
      color: #8b5cf6;
    }
  `]
})
export class PractitionerTypePillComponent {
  readonly type = input<string | undefined>();
  readonly label = computed(() => practitionerTypeLabel(this.type()));
  readonly isPro = computed(() => practitionerTypeIsPro(this.type()));
}