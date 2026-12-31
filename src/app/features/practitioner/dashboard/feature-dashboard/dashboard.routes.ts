import { Routes } from '@angular/router';

export const DASHBOARD_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('../feature-dashboard/practitioner-dashboard/practitioner-dashboard.component')
        .then(m => m.PractitionerDashboardComponent)
  }
];