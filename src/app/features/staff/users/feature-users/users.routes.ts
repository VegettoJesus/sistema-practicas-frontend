import { Routes } from '@angular/router';
import { UsersStore } from '../data-access/users-store.service';

export const USERS_ROUTES: Routes = [
  {
    path: '',
    providers: [UsersStore],
    children: [
      {
        path: '',
        loadComponent: () =>
          import('./user-list/user-list.component').then(m => m.UserListComponent)
      },
      {
        path: 'new',
        loadComponent: () =>
          import('./user-form/user-form.component').then(m => m.UserFormComponent)
      },
      {
        path: ':id/edit',
        loadComponent: () =>
          import('./user-form/user-form.component').then(m => m.UserFormComponent)
      }
    ]
  }
];