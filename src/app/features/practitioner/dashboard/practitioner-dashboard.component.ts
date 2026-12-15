import { Component, inject } from '@angular/core';
import { AuthService } from '../../../core/services/auth.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-practitioner-dashboard',
  standalone: true,
  template: `
    <div class="container mt-5">
      <div class="card shadow-sm border-0 text-center p-5">
        <i class="bi bi-mortarboard text-success" style="font-size: 5rem;"></i>
        <h2 class="mt-3 fw-bold">Portal del Practicante</h2>
        <p class="text-muted">Bienvenido al sistema de prácticas.</p>
        <button class="btn btn-danger mt-4 w-25 mx-auto" (click)="logout()">Cerrar Sesión</button>
      </div>
    </div>
  `
})
export class PractitionerDashboardComponent {
  private authService = inject(AuthService);
  private router = inject(Router);

  logout() {
    this.authService.logout();
    this.router.navigate(['/auth/practitioner-login']);
  }
}