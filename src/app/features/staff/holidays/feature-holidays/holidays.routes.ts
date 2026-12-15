import { Routes } from '@angular/router';
import { HolidaysStore } from '../data-access/holidays-store.service';

export const HOLIDAYS_ROUTES: Routes = [
  {
    path: '',
    providers: [HolidaysStore],
    children: [
      {
        path: '',
        loadComponent: () =>
          import('./holiday-list/holiday-list.component')
            .then(m => m.HolidayListComponent)
      },
      {
        path: 'new',
        loadComponent: () =>
          import('./holiday-form/holiday-form.component')
            .then(m => m.HolidayFormComponent)
      },
      {
        path: ':id/edit',
        loadComponent: () =>
          import('./holiday-form/holiday-form.component')
            .then(m => m.HolidayFormComponent)
      }
    ]
  }
];