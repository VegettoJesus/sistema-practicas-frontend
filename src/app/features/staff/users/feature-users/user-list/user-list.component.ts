import { Component, OnInit, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { PaginationComponent } from '@shared/ui';
import { paginate } from '@shared/util';
import { ConfirmDialogService, PageEvent } from '@shared/data-access';

import { UsersStore } from '../../data-access/users-store.service';
import { User } from '../../data-access/user.model';
import {
  UserAvatarComponent,
  UserStatusPillComponent,
  RoleBadgeComponent,
  AreaBadgeComponent
} from '../../ui';
import { genderLabel } from '../../util/user-labels.util';

@Component({
  selector: 'app-user-list',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    PaginationComponent,
    UserAvatarComponent,
    UserStatusPillComponent,
    RoleBadgeComponent,
    AreaBadgeComponent
  ],
  templateUrl: './user-list.component.html',
  styleUrl: './user-list.component.scss'
})
export class UserListComponent implements OnInit {
  protected readonly store = inject(UsersStore);
  private confirmDialog = inject(ConfirmDialogService);

  readonly genderLabel = genderLabel;

  readonly paginated = computed(() =>
    paginate(
      this.store.filtered(),
      this.store.currentPage(),
      this.store.pageSize()
    )
  );

  ngOnInit(): void { this.store.load(); }

  initials(u: User): string {
    const f = (u.firstName ?? '?')[0];
    const l = (u.lastName ?? '?')[0];
    return `${f}${l}`.toUpperCase();
  }

  fullName(u: User): string {
    return `${u.firstName} ${u.lastName}`.trim();
  }

  async remove(u: User): Promise<void> {
    const fullName = `${u.firstName} ${u.lastName}`;
    const confirmed = await this.confirmDialog.confirm({
      title: '¿Deshabilitar usuario?',
      message: `El usuario "${fullName}" será marcado como inactivo y no podrá iniciar sesión.`,
      confirmText: 'Deshabilitar',
      cancelText: 'Cancelar',
      variant: 'warning'
    });
    if (!confirmed) return;

    this.store.remove(u.id).subscribe({
      next: () => this.store.markInactive(u.id),
      error: err => {
        console.error(err);
        this.confirmDialog.confirm({
          title: 'No se pudo deshabilitar',
          message: 'Ocurrió un error al deshabilitar el usuario.',
          confirmText: 'Entendido',
          cancelText: '',
          variant: 'warning'
        });
      }
    });
  }

  onSearch(e: Event): void { this.store.setSearch((e.target as HTMLInputElement).value); }
  onStatusChange(e: Event): void { this.store.setStatus((e.target as HTMLSelectElement).value as any); }
  onPageChange(e: PageEvent): void {
    this.store.setPage(e.page);
    this.store.setPageSize(e.pageSize);
  }
}