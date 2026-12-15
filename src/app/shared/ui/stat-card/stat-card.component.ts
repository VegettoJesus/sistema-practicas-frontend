import { Component, input } from '@angular/core';
import { DecimalPipe } from '@angular/common';

export type TrendType = 'up' | 'down' | 'neutral';
export type StatAccent = 'primary' | 'success' | 'warning' | 'danger' | 'purple' | 'info';

@Component({
  selector: 'app-stat-card',
  standalone: true,
  imports: [DecimalPipe],
  template: `
    <div class="stat-card" [attr.data-accent]="accent()">
      <div class="stat-card__top">
        <div class="stat-card__icon">
          <i [class]="'bi ' + icon()"></i>
        </div>

        @if (trend()) {
          <span class="stat-card__trend" [class]="'is-' + trendType()">
            {{ trend() }}
            <i [class]="'bi ' + trendIcon()"></i>
          </span>
        }
      </div>

      <div class="stat-card__value-row">
        <span class="stat-card__value">{{ value() | number:'1.0-0' }}</span>
        @if (suffix()) {
          <span class="stat-card__suffix">{{ suffix() }}</span>
        }
      </div>

      <p class="stat-card__title">{{ title() }}</p>

      @if (subtitle()) {
        <p class="stat-card__subtitle">{{ subtitle() }}</p>
      }
    </div>
  `,
  styleUrl: './stat-card.component.scss'
})

export class StatCardComponent {
  readonly title      = input.required<string>();
  readonly value      = input.required<number>();
  readonly icon       = input.required<string>();
  readonly accent     = input<StatAccent>('primary');
  readonly trend      = input<string>('');
  readonly trendType  = input<TrendType>('neutral');
  readonly suffix     = input<string>('');
  readonly subtitle   = input<string>('');

  trendIcon(): string {
    switch (this.trendType()) {
      case 'up':   return 'bi-arrow-up-right';
      case 'down': return 'bi-arrow-down-right';
      default:     return 'bi-dash';
    }
  }
}