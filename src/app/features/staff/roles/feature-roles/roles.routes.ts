import { Routes } from '@angular/router';
import { RolesStore } from '../data-access/roles-store.service';

export const ROLES_ROUTES: Routes = [
  {
    path: '',
    providers: [RolesStore],
    children: [
      {
        path: '',
        loadComponent: () =>
          import('./role-list/role-list.component').then(m => m.RoleListComponent)
      },
      {
        path: 'new',
        loadComponent: () =>
          import('./role-form/role-form.component').then(m => m.RoleFormComponent)
      },
      {
        path: ':id/edit',
        loadComponent: () =>
          import('./role-form/role-form.component').then(m => m.RoleFormComponent)
      }
    ]
  }
];