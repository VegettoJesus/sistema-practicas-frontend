import { Component, computed, input } from '@angular/core';
import { AttendanceStatus } from '../../data-access/attendance.model';
import { attendanceStatusAccent } from '../../util/attendance-status.util';

@Component({
  selector: 'app-attendance-status-pill',
  standalone: true,
  template: `
    <span class="status-pill" [class]="'status-' + accent()">
      {{ status() ?? '—' }}
    </span>
  `,
  styles: [`
    .status-pill {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      padding: 5px 12px;
      border-radius: 999px;
      font-size: 0.75rem;
      font-weight: 700;
      letter-spacing: 0.2px;
      text-transform: capitalize;
    }
    .status-success  { background: rgba(16,185,129,.12);  color: #10b981; }
    .status-warning  { background: rgba(245,158,11,.12);  color: #f59e0b; }
    .status-danger   { background: rgba(239,68,68,.12);   color: #ef4444; }
    .status-info     { background: rgba(59,130,246,.12);  color: #3b82f6; }
    .status-inactive { background: rgba(100,116,139,.12); color: #64748b; }
  `]
})
export class AttendanceStatusPillComponent {
  readonly status = input<AttendanceStatus | undefined>();
  readonly accent = computed(() => attendanceStatusAccent(this.status()));
}