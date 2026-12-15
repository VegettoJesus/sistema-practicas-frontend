import { Component, computed, input } from '@angular/core';

@Component({
  selector: 'app-practitioner-avatar',
  standalone: true,
  template: `<div class="avatar">{{ initials() }}</div>`,
  styles: [`
    .avatar {
      width: 38px; height: 38px; border-radius: 50%;
      background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
      color: #fff; font-weight: 700; font-size: 0.85rem;
      display: flex; align-items: center; justify-content: center;
      flex-shrink: 0; text-transform: uppercase;
    }
  `]
})
export class PractitionerAvatarComponent {
  readonly name = input.required<string>();
  readonly initials = computed(() => (this.name() || '?')[0].toUpperCase());
}