import { Component, input } from '@angular/core';

@Component({
  selector: 'app-document-type-badge',
  standalone: true,
  template: `<span class="doc-type-badge">{{ name() ?? '—' }}</span>`,
  styles: [`
    .doc-type-badge {
      display: inline-flex; align-items: center;
      font-size: 0.7rem; font-weight: 700;
      padding: 4px 10px; border-radius: 8px;
      background: rgba(99,102,241,.08);
      color: #6366f1;
    }
  `]
})
export class DocumentTypeBadgeComponent {
  readonly name = input<string | undefined>();
}