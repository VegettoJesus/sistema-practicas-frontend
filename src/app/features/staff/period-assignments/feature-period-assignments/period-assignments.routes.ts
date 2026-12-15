import { Routes } from '@angular/router';
import { PeriodAssignmentsStore } from '../data-access/period-assignments-store.service';

export const PERIOD_ASSIGNMENTS_ROUTES: Routes = [
  {
    path: '',
    providers: [PeriodAssignmentsStore],
    loadComponent: () =>
      import('./period-practitioners/period-practitioners.component')
        .then(m => m.PeriodPractitionersComponent)
  }
];