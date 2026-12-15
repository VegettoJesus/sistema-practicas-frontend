import { Component, computed, input } from '@angular/core';

@Component({
  selector: 'app-calendar-date-cell',
  standalone: true,
  template: `
    <div class="date-cell">
      <span class="date-day">{{ parts().day }}</span>
      <span class="date-month">{{ parts().monthYear }}</span>
    </div>
  `,
  styles: [`
    .date-cell { display: flex; flex-direction: column; line-height: 1.1; }
    .date-day { font-size: 1.1rem; font-weight: 800; color: #0f172a; }
    .date-month { font-size: 0.7rem; color: #64748b; font-weight: 600; }
  `]
})
export class CalendarDateCellComponent {
  readonly date = input.required<string>();
  readonly parts = computed(() => {
    const d = this.date();
    return {
      day: d.substring(8, 10),
      monthYear: `${d.substring(5, 7)}/${d.substring(0, 4)}`
    };
  });
}