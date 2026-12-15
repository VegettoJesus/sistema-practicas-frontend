import { Component, input } from '@angular/core';

@Component({
  selector: 'app-user-avatar',
  standalone: true,
  template: `<div class="avatar">{{ initials() }}</div>`,
  styles: [`
    .avatar {
      width: 38px; height: 38px;
      border-radius: 50%;
      background: linear-gradient(135deg, #639cf1 0%, #5c9af6 100%);
      color: #fff;
      font-weight: 700;
      font-size: 0.75rem;
      display: flex; align-items: center; justify-content: center;
      flex-shrink: 0;
    }
  `]
})
export class UserAvatarComponent {
  readonly initials = input.required<string>();
}