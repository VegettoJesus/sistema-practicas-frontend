import { Component, input } from '@angular/core';

@Component({
  selector: 'app-day-pill',
  standalone: true,
  template: `<span class="day-pill">{{ day() }}</span>`,
  styles: [`
    .day-pill {
      display: inline-flex; align-items: center;
      padding: 4px 10px; border-radius: 8px;
      background: rgba(99,102,241,.1);
      color: #6366f1; font-weight: 700; font-size: 0.75rem;
    }
  `]
})
export class DayPillComponent {
  readonly day = input.required<string>();
}