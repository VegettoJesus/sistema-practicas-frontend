import { Routes } from '@angular/router';
import { PractitionersStore } from '../data-access/practitioners-store.service';

export const PRACTITIONERS_ROUTES: Routes = [
  {
    path: '',
    providers: [PractitionersStore],
    children: [
      {
        path: '',
        loadComponent: () =>
          import('./practitioner-list/practitioner-list.component')
            .then(m => m.PractitionerListComponent)
      },
      {
        path: 'new',
        loadComponent: () =>
          import('./practitioner-form/practitioner-form.component')
            .then(m => m.PractitionerFormComponent)
      },
      {
        path: ':id/edit',
        loadComponent: () =>
          import('./practitioner-form/practitioner-form.component')
            .then(m => m.PractitionerFormComponent)
      }
    ]
  }
];