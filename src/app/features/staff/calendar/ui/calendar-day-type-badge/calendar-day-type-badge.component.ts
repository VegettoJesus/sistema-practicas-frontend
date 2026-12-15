import { Component, computed, input } from '@angular/core';
import { calendarTypeColor, calendarTypeLabel } from '../../util/calendar-type.util';

@Component({
  selector: 'app-calendar-day-type-badge',
  standalone: true,
  template: `
    <span class="type-badge" [class]="'type-' + color()">
      {{ label() }}
    </span>
  `,
  styles: [`
    .type-badge {
      display: inline-flex; align-items: center;
      padding: 4px 10px; border-radius: 8px;
      font-size: 0.7rem; font-weight: 700;
      letter-spacing: 0.3px; text-transform: uppercase;
    }
    .type-success { background: rgba(16,185,129,.12); color: #10b981; }
    .type-danger  { background: rgba(239,68,68,.12);  color: #ef4444; }
    .type-blue    { background: rgba(59,130,246,.12); color: #3b82f6; }
    .type-gray    { background: rgba(100,116,139,.12); color: #64748b; }
  `]
})
export class CalendarDayTypeBadgeComponent {
  readonly dayType = input<string | undefined>();
  readonly label = computed(() => calendarTypeLabel(this.dayType()));
  readonly color = computed(() => calendarTypeColor(this.dayType()));
}