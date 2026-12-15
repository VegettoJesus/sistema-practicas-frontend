import { Injectable, inject } from '@angular/core';
import { CanActivate, Router, ActivatedRouteSnapshot } from '@angular/router';
import { AuthService } from '../services/auth.service';

@Injectable({ providedIn: 'root' })
export class RoleGuard implements CanActivate {
  private authService = inject(AuthService);
  private router = inject(Router);

  canActivate(route: ActivatedRouteSnapshot): boolean {
    if (!this.authService.isLoggedIn()) {
      this.router.navigate(['/auth/login']);
      return false;
    }

    const userRoles = this.authService.getRoles();
    const expectedRoles: string[] = route.data['roles'] ?? [];
    const excludeRoles: string[] = route.data['excludeRoles'] ?? [];

    if (expectedRoles.length > 0) {
      const hasAccess = expectedRoles.some(role => userRoles.includes(role));
      if (!hasAccess) {
        this.redirectSafely(userRoles);
        return false;
      }
    }

    if (excludeRoles.length > 0) {
      const isExcluded = excludeRoles.some(role => userRoles.includes(role));
      if (isExcluded) {
        this.redirectSafely(userRoles);
        return false;
      }
    }

    return true;
  }

  private redirectSafely(userRoles: string[]): void {
    if (userRoles.includes('ROLE_PRACTICANTE')) {
      this.router.navigate(['/practitioner/dashboard']);
      return;
    }

    this.authService.logout();
    this.router.navigate(['/auth/login']);
  }
}