import { Component, input } from '@angular/core';

@Component({
  selector: 'app-chart-card',
  standalone: true,
  template: `
    <div class="chart-card">
      <div class="chart-card__header">
        <h6 class="chart-card__title">{{ title() }}</h6>
        <ng-content select="[card-action]"></ng-content>
      </div>
      <div class="chart-card__body">
        <ng-content></ng-content>
      </div>
    </div>
  `,
  styleUrl: './chart-card.component.scss'
})
export class ChartCardComponent {
  readonly title = input.required<string>();
}