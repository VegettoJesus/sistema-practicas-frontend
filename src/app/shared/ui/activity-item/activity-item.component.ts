import { Component, input } from '@angular/core';
import { NgClass } from '@angular/common';         
import { TimeAgoPipe } from '../../utils/time-ago.pipe';

@Component({
  selector: 'app-activity-item',
  standalone: true,
  imports: [NgClass, TimeAgoPipe],                  
  template: `
    <li class="activity-item">
      <div class="activity-item__icon">
        <i class="bi" [ngClass]="icon()"></i>
      </div>
      <div class="activity-item__content">
        <p class="activity-item__title">
          {{ title() }}
          <span class="activity-item__desc">— {{ description() }}</span>
        </p>
        <small class="activity-item__time">{{ time() | timeAgo }}</small>
      </div>
    </li>
  `,
  styleUrl: './activity-item.component.scss'
})
export class ActivityItemComponent {
  readonly icon        = input.required<string>();
  readonly title       = input.required<string>();
  readonly description = input.required<string>();
  readonly time        = input.required<Date | string>();
}