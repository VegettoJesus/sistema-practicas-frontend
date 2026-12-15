import { Routes } from '@angular/router';

export const AUTH_ROUTES: Routes = [
  {
    path: 'login',
    loadComponent: () =>
      import('./staff-login/staff-login.component').then(m => m.StaffLoginComponent)
  },
  {
    path: 'practitioner-login',
    loadComponent: () =>
      import('./practitioner-login/practitioner-login.component').then(m => m.PractitionerLoginComponent)
  }
];