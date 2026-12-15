import { Routes } from '@angular/router';
import { AttendancesStore } from '../data-access/attendances-store.service';

export const ATTENDANCES_ROUTES: Routes = [
  {
    path: '',
    providers: [AttendancesStore],   
    children: [
      {
        path: '',
        loadComponent: () =>
          import('./attendance-list/attendance-list.component')
            .then(m => m.AttendanceListComponent)
      },
      {
        path: 'new',
        loadComponent: () =>
          import('./attendance-form/attendance-form.component')
            .then(m => m.AttendanceFormComponent)
      },
      {
        path: ':id/edit',
        loadComponent: () =>
          import('./attendance-form/attendance-form.component')
            .then(m => m.AttendanceFormComponent)
      }
    ]
  }
];