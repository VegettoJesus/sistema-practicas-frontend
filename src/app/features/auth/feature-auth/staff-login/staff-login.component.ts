import { Component, inject, signal } from '@angular/core';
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

  loading = signal(false);

  loginForm = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required]
  });

  async onSubmit(): Promise<void> {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    const raw = this.loginForm.getRawValue();
    const credentials = buildCredentials(raw.email ?? '', raw.password ?? '');

    this.loading.set(true);
    try {
      await this.authService.loginStaff(credentials);
      this.router.navigate(['/staff/dashboard']);
    } catch (err) {
      console.error(err);
      this.confirmDialog.confirm({
        title: 'No se pudo iniciar sesión',
        message: 'Las credenciales son incorrectas o tu cuenta no tiene permisos en la plataforma.',
        confirmText: 'Entendido',
        cancelText: '',
        variant: 'warning'
      });
    } finally {
      this.loading.set(false);
    }
  }
}