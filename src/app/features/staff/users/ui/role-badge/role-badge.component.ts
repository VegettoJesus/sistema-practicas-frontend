import { Component, computed, input } from '@angular/core';
import { NgClass } from '@angular/common';
import { roleLabel, roleColor } from '../../util/user-labels.util';

@Component({
  selector: 'app-role-badge',
  standalone: true,
  imports: [NgClass],
  template: `
    <span class="role-badge" [ngClass]="'role-' + color()">
      {{ label() }}
    </span>
  `,
  styles: [`
    .role-badge {
      display: inline-flex;
      align-items: center;
      font-size: 0.7rem;
      font-weight: 700;
      padding: 4px 10px;
      border-radius: 999px;
      letter-spacing: 0.2px;
      text-transform: uppercase;
    }
    .role-indigo { background: rgba(99,102,241,.12); color: #6366f1; }
    .role-blue   { background: rgba(59,130,246,.12); color: #3b82f6; }
    .role-purple { background: rgba(139,92,246,.12); color: #8b5cf6; }
    .role-gray   { background: rgba(100,116,139,.12); color: #64748b; }
  `]
})
export class RoleBadgeComponent {
  readonly name = input.required<string>();
  readonly label = computed(() => roleLabel(this.name()));
  readonly color = computed(() => roleColor(this.name()));
}