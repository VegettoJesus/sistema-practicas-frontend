import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

import { RolesApiService } from '../../data-access/roles-api.service';
import { RolePayload } from '../../data-access/role.model';

@Component({
  selector: 'app-role-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './role-form.component.html',
  styleUrl: './role-form.component.scss'
})
export class RoleFormComponent implements OnInit {
  private fb = inject(FormBuilder);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private roleService = inject(RolesApiService);

  isEditMode = false;
  roleId: string | null = null;

  loading = signal(false);
  saving = signal(false);
  errorMessage: string | null = null;
  isProtected = signal(false);

  form = this.fb.group({
    name: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(50)]],
    description: ['', [Validators.maxLength(200)]]
  });

  ngOnInit(): void {
    this.roleId = this.route.snapshot.paramMap.get('id');
    this.isEditMode = !!this.roleId;

    if (this.isEditMode && this.roleId) {
      this.loadRole(this.roleId);
    }
  }

  private async loadRole(id: string): Promise<void> {
    this.loading.set(true);
    this.errorMessage = null;

    try {
      const r = await this.roleService.getById(id);
      this.isProtected.set(r.protected);
      this.form.patchValue({
        name: r.name ?? '',
        description: r.description ?? ''
      });
      if (r.protected) this.form.get('name')?.disable();
    } catch (err) {
      console.error('Error en getById:', err);
      this.errorMessage = 'No se pudo cargar el rol.';
    } finally {
      this.loading.set(false);
    }
  }

  async submit(): Promise<void> {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.saving.set(true);
    this.errorMessage = null;

    const payload = this.form.getRawValue() as RolePayload;

    try {
      if (this.isEditMode && this.roleId) {
        await this.roleService.update(this.roleId, payload);
      } else {
        await this.roleService.create(payload);
      }
      this.router.navigate(['/staff/roles']);
    } catch (err: any) {
      console.error(err);
      this.errorMessage = err?.error?.message || 'No se pudo guardar el rol.';
    } finally {
      this.saving.set(false);
    }
  }

  cancel(): void { this.router.navigate(['/staff/roles']); }

  hasError(field: string): boolean {
    const control = this.form.get(field);
    return !!control && control.invalid && (control.dirty || control.touched);
  }
}