import { Component, EventEmitter, Input, Output, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive, Router } from '@angular/router';
import { AuthService } from '@core/services/auth.service';

interface NavItem {
  label: string;
  icon: string;
  route: string;
}

@Component({
  selector: 'app-practitioner-sidebar',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  templateUrl: './practitioner-sidebar.component.html',
  styleUrl: './practitioner-sidebar.component.scss'
})
export class PractitionerSidebarComponent {
  private auth = inject(AuthService);
  private router = inject(Router);

  @Input() collapsed = false;
  @Input() mobileOpen = false;
  @Output() closeMobile = new EventEmitter<void>();

  readonly navItems: NavItem[] = [
    { label: 'INICIO',                icon: 'bi-house-door-fill', route: '/practitioner/dashboard' },
    { label: 'MIS OBJETIVOS',         icon: 'bi-flag-fill',       route: '/practitioner/objectives' },
    { label: 'MI PERFIL',             icon: 'bi-person-fill',     route: '/practitioner/profile' },
    { label: 'ESTADÍSTICAS Y LOGROS', icon: 'bi-bar-chart-fill',  route: '/practitioner/stats' },
    { label: 'CALENDARIO O AGENDA',   icon: 'bi-calendar3',       route: '/practitioner/calendar' },
    { label: 'BUZÓN DE SUGERENCIAS',  icon: 'bi-lightbulb-fill',  route: '/practitioner/suggestions' },
    { label: 'ARCHIVOS',              icon: 'bi-folder-fill',     route: '/practitioner/files' },
  ];

  onNavigate(): void {
    this.closeMobile.emit();
  }

  logout(): void {
    this.auth.logout();
    this.router.navigate(['/auth/practitioner-login']);
  }
}