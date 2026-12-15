import { Routes } from '@angular/router';
import { AreasStore } from '../data-access/areas-store.service';

export const AREAS_ROUTES: Routes = [
  {
    path: '',
    providers: [AreasStore],
    children: [
      {
        path: '',
        loadComponent: () =>
          import('./area-list/area-list.component').then(m => m.AreaListComponent)
      },
      {
        path: 'new',
        loadComponent: () =>
          import('./area-form/area-form.component').then(m => m.AreaFormComponent)
      },
      {
        path: ':id/edit',
        loadComponent: () =>
          import('./area-form/area-form.component').then(m => m.AreaFormComponent)
      }
    ]
  }
];