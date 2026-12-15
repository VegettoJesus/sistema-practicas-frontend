import { Component, computed, input } from '@angular/core';
import { ApprovalStatus } from '../../data-access/practitioner-document.model';
import {
  approvalStatusClass, approvalStatusIcon, approvalStatusLabel
} from '../../util/document-approval.util';

@Component({
  selector: 'app-document-approval-pill',
  standalone: true,
  template: `
    @if (requiresApproval()) {
      <span class="approval-pill" [class]="cssClass()" [title]="comment() ?? ''">
        <i class="bi" [class]="'bi ' + icon()"></i>
        {{ label() }}
      </span>
    } @else {
      <span class="text-muted small">No requiere</span>
    }
  `,
  styles: [`
    .approval-pill {
      display: inline-flex; align-items: center; gap: 4px;
      padding: 5px 12px; border-radius: 999px;
      font-size: 0.72rem; font-weight: 700;
      letter-spacing: 0.2px;
    }
    .approval-pill i { font-size: 0.7rem; }
    .status-pending  { background: rgba(245,158,11,.12); color: #f59e0b; }
    .status-approved { background: rgba(16,185,129,.12); color: #10b981; }
    .status-rejected { background: rgba(239,68,68,.12);  color: #ef4444; }
    .status-inactive { background: rgba(100,116,139,.12); color: #64748b; }
  `]
})
export class DocumentApprovalPillComponent {
  readonly approvalStatus = input<ApprovalStatus | undefined>();
  readonly requiresApproval = input.required<boolean>();
  readonly comment = input<string | undefined>();

  readonly label = computed(() => approvalStatusLabel(this.approvalStatus()));
  readonly icon = computed(() => approvalStatusIcon(this.approvalStatus()));
  readonly cssClass = computed(() => approvalStatusClass(this.approvalStatus()));
}