import { Component, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-practitioner-placeholder',
  standalone: true,
  template: `
    <div class="placeholder">
      <i class="bi {{ icon }}"></i>
      <h2>{{ title }}</h2>
      <p>Esta sección estará disponible próximamente.</p>
    </div>
  `,
  styles: [`
    .placeholder {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      text-align: center;
      padding: 4rem 2rem;
      color: #6b7280;
      background: #fff;
      border-radius: 16px;
      box-shadow: 0 2px 10px rgba(0,0,0,.06);
    }
    i { font-size: 4rem; color: #10b981; margin-bottom: 1rem; }
    h2 { margin: 0 0 .5rem; color: #111827; font-size: 1.5rem; }
    p { margin: 0; }
  `]
})
export class PractitionerPlaceholderComponent {
  private route = inject(ActivatedRoute);
  title = this.route.snapshot.data['title'] ?? 'Sección';
  icon  = this.route.snapshot.data['icon']  ?? 'bi-grid';
}