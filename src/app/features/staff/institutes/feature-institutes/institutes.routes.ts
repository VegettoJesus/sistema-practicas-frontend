import { Routes } from '@angular/router';
import { InstitutesStore } from '../data-access/institutes-store.service';

export const INSTITUTES_ROUTES: Routes = [
  {
    path: '',
    providers: [InstitutesStore],
    children: [
      {
        path: '',
        loadComponent: () =>
          import('./institute-list/institute-list.component')
            .then(m => m.InstituteListComponent)
      },
      {
        path: 'new',
        loadComponent: () =>
          import('./institute-form/institute-form.component')
            .then(m => m.InstituteFormComponent)
      },
      {
        path: ':id/edit',
        loadComponent: () =>
          import('./institute-form/institute-form.component')
            .then(m => m.InstituteFormComponent)
      }
    ]
  }
];