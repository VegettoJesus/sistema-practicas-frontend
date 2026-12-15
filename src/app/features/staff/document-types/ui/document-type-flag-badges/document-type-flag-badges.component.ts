import { Component, input } from '@angular/core';

@Component({
  selector: 'app-document-type-flag-badges',
  standalone: true,
  template: `
    <div class="flag-badges">
      @if (mandatory()) {
        <span class="flag-badge flag-mandatory">
          <i class="bi bi-exclamation-circle-fill"></i> Obligatorio
        </span>
      }
      @if (requiresApproval()) {
        <span class="flag-badge flag-approval">
          <i class="bi bi-shield-check"></i> Requiere aprobación
        </span>
      }
      @if (!mandatory() && !requiresApproval()) {
        <span class="text-muted small">—</span>
      }
    </div>
  `,
  styles: [`
    .flag-badges { display: flex; flex-wrap: wrap; gap: 6px; }
    .flag-badge {
      display: inline-flex; align-items: center; gap: 4px;
      font-size: 0.7rem; font-weight: 700;
      padding: 4px 10px; border-radius: 999px;
      letter-spacing: 0.2px;
    }
    .flag-badge i { font-size: 0.65rem; }
    .flag-mandatory { background: rgba(239,68,68,.12); color: #ef4444; }
    .flag-approval  { background: rgba(99,102,241,.12); color: #6366f1; }
  `]
})
export class DocumentTypeFlagBadgesComponent {
  readonly mandatory = input.required<boolean>();
  readonly requiresApproval = input.required<boolean>();
}