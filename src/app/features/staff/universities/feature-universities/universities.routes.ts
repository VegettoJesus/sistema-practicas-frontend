import { Routes } from '@angular/router';
import { UniversitiesStore } from '../data-access/universities-store.service';

export const UNIVERSITIES_ROUTES: Routes = [
  {
    path: '',
    providers: [UniversitiesStore],
    children: [
      {
        path: '',
        loadComponent: () =>
          import('./university-list/university-list.component').then(m => m.UniversityListComponent)
      },
      {
        path: 'new',
        loadComponent: () =>
          import('./university-form/university-form.component').then(m => m.UniversityFormComponent)
      },
      {
        path: ':id/edit',
        loadComponent: () =>
          import('./university-form/university-form.component').then(m => m.UniversityFormComponent)
      }
    ]
  }
];