import { Component, input } from '@angular/core';

@Component({
  selector: 'app-criterion-hierarchy-badge',
  standalone: true,
  template: `
    @if (parentName()) {
      <span class="hierarchy-badge">
        <i class="bi bi-diagram-2"></i> {{ parentName() }}
      </span>
    } @else {
      <span class="text-muted small">Raíz</span>
    }
  `,
  styles: [`
    .hierarchy-badge {
      display: inline-flex; align-items: center; gap: 4px;
      font-size: 0.75rem; font-weight: 600; color: #64748b;
    }
    .hierarchy-badge i { font-size: 0.7rem; }
  `]
})
export class CriterionHierarchyBadgeComponent {
  readonly parentName = input<string | undefined>();
}