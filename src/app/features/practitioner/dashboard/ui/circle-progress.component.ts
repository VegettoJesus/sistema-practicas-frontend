import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-circle-progress',
  standalone: true,
  template: `
    <div class="circle-wrap">
      <svg viewBox="0 0 100 100" class="circle-svg">
        <circle cx="50" cy="50" r="42" class="circle-bg" />
        <circle cx="50" cy="50" r="42" class="circle-fg"
                [attr.stroke]="color"
                [attr.stroke-dasharray]="dashArray"
                [attr.stroke-dashoffset]="dashOffset" />
      </svg>
      <div class="circle-content">
        <span class="circle-value">{{ value }}</span>
        <span class="circle-unit">{{ unit }}</span>
      </div>
    </div>
  `,
  styles: [`
    .circle-wrap { position: relative; width: 110px; height: 110px; }
    .circle-svg { width: 100%; height: 100%; transform: rotate(-90deg); }
    .circle-bg { fill: none; stroke: #e5e7eb; stroke-width: 8; }
    .circle-fg { fill: none; stroke-width: 8; stroke-linecap: round;
                 transition: stroke-dashoffset .5s ease; }
    .circle-content { position: absolute; inset: 0; display: flex;
                      flex-direction: column; align-items: center; justify-content: center; }
    .circle-value { font-size: 1.35rem; font-weight: 800; color: #111827; line-height: 1; }
    .circle-unit  { font-size: .68rem; color: #6b7280; margin-top: 4px; }
  `]
})
export class CircleProgressComponent {
  @Input() value: number | string = 0;
  @Input() unit = '';
  @Input() percent = 0;
  @Input() color = '#10b981';

  private readonly circumference = 2 * Math.PI * 42;

  get dashArray(): string {
    return `${this.circumference} ${this.circumference}`;
  }

  get dashOffset(): number {
    return this.circumference * (1 - this.percent / 100);
  }
}