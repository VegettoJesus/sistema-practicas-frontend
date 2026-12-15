import { Routes } from '@angular/router';
import { CareersStore } from '../data-access/careers-store.service';

export const CAREERS_ROUTES: Routes = [
  {
    path: '',
    providers: [CareersStore],
    children: [
      {
        path: '',
        loadComponent: () =>
          import('./career-list/career-list.component')
            .then(m => m.CareerListComponent)
      },
      {
        path: 'new',
        loadComponent: () =>
          import('./career-form/career-form.component')
            .then(m => m.CareerFormComponent)
      },
      {
        path: ':id/edit',
        loadComponent: () =>
          import('./career-form/career-form.component')
            .then(m => m.CareerFormComponent)
      }
    ]
  }
];