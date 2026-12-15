import { Routes } from '@angular/router';
import { CalendarStore } from '../data-access/calendar-store.service';

export const CALENDAR_ROUTES: Routes = [
  {
    path: '',
    providers: [CalendarStore],
    children: [
      {
        path: '',
        loadComponent: () =>
          import('./calendar-list/calendar-list.component')
            .then(m => m.CalendarListComponent)
      },
      {
        path: 'new',
        loadComponent: () =>
          import('./calendar-form/calendar-form.component')
            .then(m => m.CalendarFormComponent)
      },
      {
        path: ':id/edit',
        loadComponent: () =>
          import('./calendar-form/calendar-form.component')
            .then(m => m.CalendarFormComponent)
      }
    ]
  }
];