import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormArray, FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { finalize, forkJoin, of } from 'rxjs';

import { UsersApiService } from '../../data-access/users-api.service';
import { Gender, GENDER_OPTIONS, User } from '../../data-access/user.model';
import { roleLabel as labelFor } from '../../util/user-labels.util';

import { RolesApiService, Role } from '@staff/roles';
import { roleColor } from '@shared/util';
import { AreasApiService, Area } from '@staff/areas';

@Component({
  selector: 'app-user-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './user-form.component.html',
  styleUrl: './user-form.component.scss'
})
export class UserFormComponent implements OnInit {
  private fb = inject(FormBuilder);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private userService = inject(UsersApiService);
  private roleService = inject(RolesApiService);
  private areaService = inject(AreasApiService);

  genderOptions = GENDER_OPTIONS;

  isEditMode = false;
  userId: string | null = null;

  loading = signal(false);
  saving = signal(false);
  errorMessage: string | null = null;

  availableRoles: Role[] = [];
  areas = signal<Area[]>([]);

  form = this.fb.group({
    firstName: ['', [Validators.required, Validators.maxLength(100)]],
    lastName: ['', [Validators.required, Validators.maxLength(100)]],
    email: ['', [Validators.required, Validators.email, Validators.maxLength(150)]],
    documentNumber: ['', [Validators.maxLength(30)]],
    phone: ['', [Validators.maxLength(30)]],
    gender: [null as Gender | null],
    password: [''],
    active: [true],
    areaId: [null as string | null],
    roles: this.fb.array([])
  });

  get rolesArray(): FormArray {
    return this.form.get('roles') as FormArray;
  }

  get passwordOrDniMissing(): boolean {
    if (this.isEditMode) return false;
    const pwd = (this.form.controls.password.value ?? '').trim();
    const dni = (this.form.controls.documentNumber.value ?? '').trim();
    return !pwd && !dni;
  }

  ngOnInit(): void {
    this.userId = this.route.snapshot.paramMap.get('id');
    this.isEditMode = !!this.userId;

    this.loadRolesAndUser();
    this.form.valueChanges.subscribe(() => {
      if (this.isEditMode) return;
      const requiredMsg = 'Debes indicar una contraseña o un número de documento.';
      if (this.passwordOrDniMissing) this.errorMessage = requiredMsg;
      else if (this.errorMessage === requiredMsg) this.errorMessage = null;
    });
  }

  private loadRolesAndUser(): void {
    this.loading.set(true);
    this.errorMessage = null;

    const roles$ = this.roleService.list();
    const areas$ = this.areaService.list();
    const user$ = this.isEditMode && this.userId
      ? this.userService.getById(this.userId)
      : of(null);

    forkJoin({ roles: roles$, areas: areas$, user: user$ })
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: ({ roles, areas, user }) => {
          this.availableRoles = roles;
          this.areas.set(areas.filter(a => a.active));
          this.buildRolesArray(roles);
          if (user) this.patchUser(user);
        },
        error: err => {
          console.error('Error al cargar:', err);
          this.errorMessage = 'No se pudieron cargar los datos iniciales.';
        }
      });
  }

  private buildRolesArray(roles: Role[]): void {
    this.rolesArray.clear();
    roles.forEach(r => {
      this.rolesArray.push(this.fb.group({
        name: [r.name],
        label: [labelFor(r.name)],
        description: [r.description ?? ''],
        color: [roleColor(r.name)],
        checked: [false]
      }));
    });
  }

  private patchUser(u: User): void {
    try {
      this.form.patchValue({
        firstName: u.firstName ?? '',
        lastName: u.lastName ?? '',
        email: u.email ?? '',
        documentNumber: u.documentNumber ?? '',
        phone: u.phone ?? '',
        gender: (u.gender as Gender) ?? null,
        active: u.active ?? true,
        areaId: u.areaId ?? null
      });

      const userRoles = u.roles ?? [];
      this.rolesArray.controls.forEach(ctrl => {
        const name = ctrl.get('name')?.value;
        ctrl.get('checked')?.setValue(userRoles.includes(name));
      });
    } catch (e) {
      console.error('Error en patchUser:', e);
      this.errorMessage = 'Los datos llegaron pero no se pudieron mostrar.';
    }
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    if (this.passwordOrDniMissing) {
      this.errorMessage = 'Debes indicar una contraseña o un número de documento.';
      return;
    }

    const selectedRoles = this.rolesArray.controls
      .filter(c => c.get('checked')?.value)
      .map(c => c.get('name')?.value as string);

    if (selectedRoles.length === 0) {
      this.errorMessage = 'Debes asignar al menos un rol al usuario.';
      return;
    }

    this.saving.set(true);
    this.errorMessage = null;

    const raw = this.form.value;
    const payload: any = {
      firstName: raw.firstName,
      lastName: raw.lastName,
      email: raw.email,
      documentNumber: raw.documentNumber || undefined,
      phone: raw.phone || undefined,
      gender: raw.gender || null,
      active: raw.active,
      areaId: raw.areaId || null,
      roles: selectedRoles
    };
    if (raw.password && raw.password.trim().length > 0) {
      payload.password = raw.password.trim();
    }

    const request = this.isEditMode && this.userId
      ? this.userService.update(this.userId, payload)
      : this.userService.create(payload);

    request.subscribe({
      next: () => {
        this.saving.set(false);
        this.router.navigate(['/staff/users']);
      },
      error: err => {
        console.error(err);
        this.saving.set(false);
        this.errorMessage = err?.error?.message || 'No se pudo guardar el usuario.';
      }
    });
  }

  cancel(): void {
    this.router.navigate(['/staff/users']);
  }

  hasError(field: string): boolean {
    const control = this.form.get(field);
    return !!control && control.invalid && (control.dirty || control.touched);
  }
}