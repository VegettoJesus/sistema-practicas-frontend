import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { AuthService } from '@core/services/auth.service';
import { ConfirmDialogService } from '@shared/data-access';
import { buildCredentials } from '../../util/auth-credentials.util';

@Component({
  selector: 'app-practitioner-login',
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule, RouterLink],
  templateUrl: './practitioner-login.component.html',
  styleUrl: './practitioner-login.component.scss'
})
export class PractitionerLoginComponent {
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

    this.authService.loginPracticante(credentials).subscribe({
      next: () => this.router.navigate(['/practitioner/dashboard']),
      error: () => {
        this.confirmDialog.confirm({
          title: 'No se pudo iniciar sesión',
          message: 'Credenciales incorrectas o no es un usuario practicante.',
          confirmText: 'Entendido',
          cancelText: '',
          variant: 'warning'
        });
      }
    });
  }
}