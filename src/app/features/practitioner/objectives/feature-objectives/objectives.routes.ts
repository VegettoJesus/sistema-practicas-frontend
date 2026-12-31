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
        path: ':id',
        loadComponent: () =>
          import('./objective-detail/objective-detail.component')
            .then(m => m.ObjectiveDetailComponent)
      }
    ]
  }
];