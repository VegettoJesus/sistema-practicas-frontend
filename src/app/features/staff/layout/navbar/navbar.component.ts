import { Component, EventEmitter, Output, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { AuthService } from '../../../../core/services/auth.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './navbar.component.html',
  styleUrl: './navbar.component.scss'
})
export class NavbarComponent {
  private authService = inject(AuthService);
  private router = inject(Router);

  @Output() toggleSidebar = new EventEmitter<void>();

  email = localStorage.getItem('email') ?? 'Usuario';
  roles = this.authService.getRoles();

  get roleLabel(): string {
    const role = this.roles[0] ?? '';
    return role.replace('ROLE_', '') || 'STAFF';
  }

  get initials(): string {
    return this.email.substring(0, 2).toUpperCase();
  }

  onToggleSidebar() {
    this.toggleSidebar.emit();
  }

  logout() {
    this.authService.logout();
    this.router.navigate(['/auth/login']);
  }
}