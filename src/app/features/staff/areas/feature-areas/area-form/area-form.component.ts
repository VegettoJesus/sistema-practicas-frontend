import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';

import { AreasApiService } from '../../data-access/areas-api.service';
import { AreasStore } from '../../data-access/areas-store.service';
import { AreaPayload } from '../../data-access/area.model';
import { UsersApiService, User, roleLabel } from '@staff/users';

@Component({
  selector: 'app-area-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './area-form.component.html',
  styleUrl: './area-form.component.scss'
})
export class AreaFormComponent implements OnInit {
  private fb = inject(FormBuilder);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private areaService = inject(AreasApiService);      
  private store = inject(AreasStore);                   
  private userService = inject(UsersApiService);

  isEditMode = false;
  areaId: string | null = null;

  loading = signal(false);
  saving = signal(false);
  errorMessage: string | null = null;
  users = signal<User[]>([]);

  form = this.fb.group({
    name: ['', [Validators.required, Validators.maxLength(100)]],
    description: ['', [Validators.maxLength(250)]],
    managerId: [null as string | null],
    active: [true]
  });

  ngOnInit(): void {
    this.areaId = this.route.snapshot.paramMap.get('id');
    this.isEditMode = !!this.areaId;

    if (this.isEditMode && this.areaId) {
      this.loadEditModeData(this.areaId);
    } else {
      this.loadUsers();
    }
  }

  private async loadEditModeData(id: string): Promise<void> {
    this.loading.set(true);
    this.errorMessage = null;

    try {
      const [area, users] = await Promise.all([
        this.areaService.getById(id),
        this.userService.list()                
      ]);

      const filteredUsers = this.filterEligibleManagers(users, area.managerId ?? null);
      this.users.set(filteredUsers);

      this.form.patchValue({
        name: area.name ?? '',
        description: area.description ?? '',
        managerId: area.managerId ?? null,
        active: area.active ?? true
      });
    } catch (err) {
      console.error('Error cargando datos:', err);
      this.errorMessage = 'No se pudieron cargar los datos del área.';
    } finally {
      this.loading.set(false);
    }
  }

  private async loadUsers(currentManagerId: string | null = null): Promise<void> {
    try {
      const users = await this.userService.list(); 
      this.users.set(this.filterEligibleManagers(users, currentManagerId));
    } catch (err) {
      console.error('Error cargando usuarios:', err);
    }
  }

  private filterEligibleManagers(users: User[], currentManagerId: string | null): User[] {
    return users.filter(u => {
      if (!u.active) return false;
      if (u.roles.includes('PRACTICANTE')) {
        return u.id === currentManagerId;
      }
      return true;
    });
  }

  async submit(): Promise<void> {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.saving.set(true);
    this.errorMessage = null;

    const raw = this.form.getRawValue();
    const payload: AreaPayload = {
      name: raw.name ?? '',
      description: raw.description || undefined,
      managerId: raw.managerId || undefined,
      active: raw.active ?? true
    };

    try {
      if (this.isEditMode && this.areaId) {
        await this.store.update(this.areaId, payload);   
      } else {
        await this.store.create(payload);                 
      }
      this.router.navigate(['/staff/areas']);
    } catch (err: any) {
      console.error(err);
      this.errorMessage = err?.error?.message || 'No se pudo guardar el área.';
    } finally {
      this.saving.set(false);
    }
  }

  cancel(): void {
    this.router.navigate(['/staff/areas']);
  }

  hasError(field: string): boolean {
    const control = this.form.get(field);
    return !!control && control.invalid && (control.dirty || control.touched);
  }

  userDisplayName(u: User): string {
    return `${u.firstName} ${u.lastName}`.trim();
  }

  userRolesLabel(u: User): string {
    return u.roles.map(r => roleLabel(r)).join(' · ');
  }
}