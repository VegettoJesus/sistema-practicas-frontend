import { Routes } from '@angular/router';
import { PractitionerLayoutComponent } from '../layout';

export const PRACTITIONER_ROUTES: Routes = [
  {
    path: '',
    component: PractitionerLayoutComponent,
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      {
        path: 'dashboard',
        loadChildren: () => import('./feature-dashboard').then(m => m.DASHBOARD_ROUTES)
      },
      {
        path: 'profile',
        loadComponent: () =>
          import('./feature-placeholder').then(m => m.PractitionerPlaceholderComponent),
        data: { title: 'Mi Perfil', icon: 'bi-person-fill' }
      },
      {
        path: 'stats',
        loadComponent: () =>
          import('./feature-placeholder').then(m => m.PractitionerPlaceholderComponent),
        data: { title: 'Estadísticas y Logros', icon: 'bi-bar-chart-fill' }
      },
      {
        path: 'calendar',
        loadComponent: () =>
          import('./feature-placeholder').then(m => m.PractitionerPlaceholderComponent),
        data: { title: 'Calendario o Agenda', icon: 'bi-calendar3' }
      },
      {
        path: 'suggestions',
        loadComponent: () =>
          import('./feature-placeholder').then(m => m.PractitionerPlaceholderComponent),
        data: { title: 'Buzón de Sugerencias', icon: 'bi-lightbulb-fill' }
      },
      {
        path: 'files',
        loadComponent: () =>
          import('./feature-placeholder').then(m => m.PractitionerPlaceholderComponent),
        data: { title: 'Archivos', icon: 'bi-folder-fill' }
      },
      {
        path: 'objectives',
        loadChildren: () => import('../objectives').then(m => m.OBJECTIVES_ROUTES)
      },
    ]
  }
];