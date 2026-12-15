import { Routes } from '@angular/router';
import { DashboardStore } from '../data-access/dashboard-store.service';

export const DASHBOARD_ROUTES: Routes = [
  {
    path: '',
    providers: [DashboardStore],
    loadComponent: () =>
      import('./dashboard/dashboard.component')
        .then(m => m.AdminDashboardComponent)
  }
];