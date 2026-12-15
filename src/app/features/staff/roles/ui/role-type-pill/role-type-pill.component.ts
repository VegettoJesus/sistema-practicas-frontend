import { Component, computed, input } from '@angular/core';
import { roleColor } from '@shared/util';

@Component({
  selector: 'app-role-type-pill',
  standalone: true,
  template: `<div class="avatar" [class]="'role-' + color()">{{ initials() }}</div>`,
  styles: [`
    .avatar {
      width: 38px; height: 38px; border-radius: 50%;
      color: #fff; font-weight: 700; font-size: 0.75rem;
      display: flex; align-items: center; justify-content: center;
      flex-shrink: 0;
    }
    .role-indigo  { background: linear-gradient(135deg, #6366f1 0%, #818cf8 100%); }
    .role-blue    { background: linear-gradient(135deg, #3b82f6 0%, #60a5fa 100%); }
    .role-purple  { background: linear-gradient(135deg, #8b5cf6 0%, #a78bfa 100%); }
    .role-emerald { background: linear-gradient(135deg, #10b981 0%, #34d399 100%); }
    .role-amber   { background: linear-gradient(135deg, #f59e0b 0%, #fbbf24 100%); }
    .role-rose    { background: linear-gradient(135deg, #f43f5e 0%, #fb7185 100%); }
    .role-cyan    { background: linear-gradient(135deg, #06b6d4 0%, #22d3ee 100%); }
    .role-gray    { background: linear-gradient(135deg, #64748b 0%, #94a3b8 100%); }
  `]
})
export class RoleTypePillComponent {
  readonly name = input.required<string>();
  readonly initials = computed(() => this.name().substring(0, 2).toUpperCase());
  readonly color = computed(() => roleColor(this.name()));
}