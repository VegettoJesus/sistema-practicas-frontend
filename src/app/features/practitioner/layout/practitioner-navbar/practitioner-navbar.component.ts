import { Component, EventEmitter, Input, Output, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService } from '@core/services/auth.service';

@Component({
  selector: 'app-practitioner-navbar',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './practitioner-navbar.component.html',
  styleUrl: './practitioner-navbar.component.scss'
})
export class PractitionerNavbarComponent {
  private auth = inject(AuthService);

  @Input() collapsed = false;
  @Output() toggleSidebar = new EventEmitter<void>();

  nombre = this.auth.getNombre();
  today = new Intl.DateTimeFormat('es-ES', { day: '2-digit', month: 'long' })
            .format(new Date());
}