import { Routes } from '@angular/router';
import { PeriodsStore } from '../data-access/periods-store.service';

export const PERIODS_ROUTES: Routes = [
  {
    path: '',
    providers: [PeriodsStore],
    children: [
      {
        path: '',
        loadComponent: () =>
          import('./period-list/period-list.component')
            .then(m => m.PeriodListComponent)
      },
      {
        path: 'new',
        loadComponent: () =>
          import('./period-form/period-form.component')
            .then(m => m.PeriodFormComponent)
      },
      {
        path: ':id/edit',
        loadComponent: () =>
          import('./period-form/period-form.component')
            .then(m => m.PeriodFormComponent)
      }
    ]
  }
];