import { Component, input } from '@angular/core';

@Component({
  selector: 'app-progress-row',
  standalone: true,
  template: `
    <div class="progress-row">
      <div class="progress-row__head">
        <span class="progress-row__label">{{ label() }}</span>
        <span class="progress-row__value">{{ value() }}</span>
      </div>
      <div class="progress-row__bar">
        <div class="progress-row__fill" [style.width.%]="percentage()"></div>
      </div>
    </div>
  `,
  styleUrl: './progress-row.component.scss'
})
export class ProgressRowComponent {
  readonly label      = input.required<string>();
  readonly value      = input.required<number>();
  readonly percentage = input.required<number>();
}