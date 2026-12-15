import { Component, input } from '@angular/core';

@Component({
  selector: 'app-area-badge',
  standalone: true,
  template: `
    <span class="area-badge">
      <i class="bi bi-diagram-3"></i>
      {{ name() }}
    </span>
  `,
  styles: [`
    .area-badge {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      font-size: 0.75rem;
      font-weight: 600;
      padding: 4px 10px;
      border-radius: 8px;
      background: rgba(99,102,241,.08);
      color: #6366f1;
    }
    i { font-size: 0.7rem; }
  `]
})
export class AreaBadgeComponent {
  readonly name = input.required<string>();
}