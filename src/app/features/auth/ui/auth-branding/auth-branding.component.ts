import { Component, input } from '@angular/core';

@Component({
  selector: 'app-auth-branding',
  standalone: true,
  template: `
    <div class="branding">
      <i class="bi bi-mortarboard-fill logo-icon"></i>
      <h1 class="title">{{ title() }}</h1>
      <p class="subtitle">{{ subtitle() }}</p>
      <div class="divider"></div>
    </div>
  `,
  styles: [`
    .branding {
      display: flex; flex-direction: column;
      align-items: center; text-align: center;
      color: #fff;
    }
    .logo-icon {
      font-size: 6.5rem;
      filter: drop-shadow(0 4px 6px rgba(0,0,0,.3));
      text-shadow: 0 0 40px rgba(255,255,255,.2);
      line-height: 1;
      margin-bottom: 16px;
    }
    .title {
      font-size: 2rem; font-weight: 800;
      margin: 0 0 8px; line-height: 1.2;
    }
    .subtitle {
      font-size: .95rem; opacity: .7; margin: 0 0 16px;
    }
    .divider {
      width: 60px; height: 3px;
      background: #0d6efd; border-radius: 2px;
      box-shadow: 0 0 10px rgba(13,110,253,.5);
    }
    @media (max-width: 991.98px) {
      .logo-icon { font-size: 5rem; }
      .title { font-size: 1.8rem; }
    }
  `]
})
export class AuthBrandingComponent {
  readonly title = input.required<string>();
  readonly subtitle = input.required<string>();
}