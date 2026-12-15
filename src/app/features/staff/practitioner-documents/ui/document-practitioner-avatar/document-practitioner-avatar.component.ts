import { Component, computed, input } from '@angular/core';

@Component({
  selector: 'app-document-practitioner-avatar',
  standalone: true,
  template: `<div class="mini-avatar">{{ initials() }}</div>`,
  styles: [`
    .mini-avatar {
      width: 26px; height: 26px; border-radius: 50%;
      background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
      color: #fff;
      font-size: 0.65rem; font-weight: 700;
      display: flex; align-items: center; justify-content: center;
      flex-shrink: 0;
    }
  `]
})
export class DocumentPractitionerAvatarComponent {
  readonly name = input<string | undefined>();
  readonly initials = computed(() => {
    const n = this.name();
    if (!n) return '?';
    return n.split(' ').filter(Boolean).slice(0, 2)
      .map(x => x[0].toUpperCase()).join('');
  });
}