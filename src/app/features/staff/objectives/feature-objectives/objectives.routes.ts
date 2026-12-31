import { Routes } from '@angular/router';
import { ObjectivesStore } from '../data-access/objectives-store.service';

export const OBJECTIVES_ROUTES: Routes = [
  {
    path: '',
    providers: [ObjectivesStore],
    children: [
      {
        path: '',
        loadComponent: () =>
          import('./objective-list/objective-list.component')
            .then(m => m.ObjectiveListComponent)
      },
      {
        path: 'new',
        loadComponent: () =>
          import('./objective-form/objective-form.component')
            .then(m => m.ObjectiveFormComponent)
      },
      {
        path: ':id',
        loadComponent: () =>
          import('./objective-detail/objective-detail.component')
            .then(m => m.ObjectiveDetailComponent)
      },
      {
        path: ':id/edit',
        loadComponent: () =>
          import('./objective-form/objective-form.component')
            .then(m => m.ObjectiveFormComponent)
      }
    ]
  }
];