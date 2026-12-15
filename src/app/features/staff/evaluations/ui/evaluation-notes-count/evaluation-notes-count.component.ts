import { Component, input } from '@angular/core';

@Component({
  selector: 'app-evaluation-notes-count',
  standalone: true,
  template: `
    <span class="notes-count">
      <i class="bi bi-clipboard-check"></i> {{ count() ?? 0 }}
    </span>
  `,
  styles: [`
    .notes-count {
      display: inline-flex; align-items: center; gap: 4px;
      padding: 4px 10px; border-radius: 8px;
      background: rgba(99,102,241,.08);
      color: #6366f1;
      font-size: 0.72rem; font-weight: 700;
    }
  `]
})
export class EvaluationNotesCountComponent {
  readonly count = input<number | undefined>();
}