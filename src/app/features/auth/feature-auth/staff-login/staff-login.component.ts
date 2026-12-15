import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';

import { AuthService } from '@core/services/auth.service';
import { ConfirmDialogService } from '@shared/data-access';
import { buildCredentials } from '../../util/auth-credentials.util';
import { AuthBrandingComponent } from '../../ui/auth-branding/auth-branding.component';

@Component({
  selector: 'app-staff-login',
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule, AuthBrandingComponent], 
  templateUrl: './staff-login.component.html',
  styleUrl: './staff-login.component.scss'
})
export class StaffLoginComponent {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private router = inject(Router);
  private confirmDialog = inject(ConfirmDialogService);

  loginForm = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required]
  });

  onSubmit(): void {
    if (this.loginForm.invalid) return;

    const raw = this.loginForm.getRawValue();
    const credentials = buildCredentials(raw.email ?? '', raw.password ?? '');

    this.authService.loginStaff(credentials).subscribe({
      next: () => this.router.navigate(['/staff/dashboard']),
      error: () => {
        this.confirmDialog.confirm({
          title: 'No se pudo iniciar sesión',
          message: 'Las credenciales son incorrectas o tu cuenta no tiene permisos de Staff.',
          confirmText: 'Entendido',
          cancelText: '',
          variant: 'warning'
        });
      }
    });
  }
}