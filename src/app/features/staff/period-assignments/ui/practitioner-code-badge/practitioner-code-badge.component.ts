import { Component, input } from '@angular/core';

@Component({
  selector: 'app-practitioner-code-badge',
  standalone: true,
  template: `<span class="code-badge">{{ code() }}</span>`,
  styles: [`
    .code-badge {
      display: inline-flex; align-items: center;
      padding: 4px 10px; border-radius: 8px;
      background: rgba(99,102,241,.08);
      color: #6366f1;
      font-size: 0.72rem; font-weight: 700;
      letter-spacing: 0.2px;
    }
  `]
})
export class PractitionerCodeBadgeComponent {
  readonly code = input.required<string>();
}