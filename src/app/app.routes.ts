import { Routes } from '@angular/router';
import { RoleGuard } from './core/guards/role.guard';
import { StaffLayoutComponent } from './features/staff/layout/staff-layout/staff-layout.component';

export const routes: Routes = [
  { path: '', redirectTo: 'auth/login', pathMatch: 'full' },
  {
    path: 'auth',
    loadChildren: () => import('@features/auth').then(m => m.AUTH_ROUTES)
  },
  
  {
    path: 'staff',
    component: StaffLayoutComponent,
    canActivate: [RoleGuard],
    data: { excludeRoles: ['ROLE_PRACTICANTE'] },
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      {
        path: 'dashboard',
        loadChildren: () => import('@staff/dashboard').then(m => m.DASHBOARD_ROUTES)
      },
      {
        path: 'practitioners',
        canActivate: [RoleGuard],
        data: { roles: ['ROLE_ADMIN', 'ROLE_RRHH', 'ROLE_SUPERVISOR'] },
        loadChildren: () => import('@staff/practitioners').then(m => m.PRACTITIONERS_ROUTES)
      },
      {
        path: 'roles',
        canActivate: [RoleGuard],
        data: { roles: ['ROLE_ADMIN'] },
        loadChildren: () => import('@staff/roles').then(m => m.ROLES_ROUTES)
      },
      {
        path: 'practitioners/:id/schedules',
        canActivate: [RoleGuard],
        data: { roles: ['ROLE_ADMIN', 'ROLE_RRHH', 'ROLE_SUPERVISOR'] },
        loadChildren: () => import('@staff/schedules').then(m => m.SCHEDULES_ROUTES)
      },
      {
        path: 'universities',
        canActivate: [RoleGuard],
        data: { roles: ['ROLE_ADMIN'] },
        loadChildren: () => import('@staff/universities').then(m => m.UNIVERSITIES_ROUTES)
      },
      {
        path: 'institutes',
        canActivate: [RoleGuard],
        data: { roles: ['ROLE_ADMIN'] },
        loadChildren: () => import('@staff/institutes').then(m => m.INSTITUTES_ROUTES)
      },
      {
        path: 'careers',
        canActivate: [RoleGuard],
        data: { roles: ['ROLE_ADMIN'] },
        loadChildren: () => import('@staff/careers').then(m => m.CAREERS_ROUTES)
      },
      {
        path: 'users',
        canActivate: [RoleGuard],
        data: { roles: ['ROLE_ADMIN'] },
        loadChildren: () => import('@staff/users').then(m => m.USERS_ROUTES)
      },
      {
        path: 'areas',
        canActivate: [RoleGuard],
        data: { roles: ['ROLE_ADMIN'] },
        loadChildren: () => import('@staff/areas').then(m => m.AREAS_ROUTES)
      },
      {
        path: 'periods/:id/practitioners',
        canActivate: [RoleGuard],
        data: { roles: ['ROLE_ADMIN', 'ROLE_RRHH', 'ROLE_SUPERVISOR'] },
        loadChildren: () => import('@staff/period-assignments').then(m => m.PERIOD_ASSIGNMENTS_ROUTES)
      },
      {
        path: 'periods',
        canActivate: [RoleGuard],
        data: { roles: ['ROLE_ADMIN', 'ROLE_RRHH'] },
        loadChildren: () => import('@staff/periods').then(m => m.PERIODS_ROUTES)
      },
      {
        path: 'holidays',
        canActivate: [RoleGuard],
        data: { roles: ['ROLE_ADMIN'] },
        loadChildren: () => import('@staff/holidays').then(m => m.HOLIDAYS_ROUTES)
      },
      {
        path: 'document-types',
        canActivate: [RoleGuard],
        data: { roles: ['ROLE_ADMIN'] },
        loadChildren: () => import('@staff/document-types').then(m => m.DOCUMENT_TYPES_ROUTES)
      },
      {
        path: 'calendar',
        canActivate: [RoleGuard],
        data: { roles: ['ROLE_ADMIN'] },
        loadChildren: () => import('@staff/calendar').then(m => m.CALENDAR_ROUTES)
      },
      {
        path: 'practitioner-documents',
        canActivate: [RoleGuard],
        data: { roles: ['ROLE_ADMIN', 'ROLE_RRHH'] },
        loadChildren: () =>
          import('@staff/practitioner-documents').then(m => m.PRACTITIONER_DOCUMENTS_ROUTES)
      },
      {
        path: 'attendances',
        canActivate: [RoleGuard],
        data: { roles: ['ROLE_ADMIN', 'ROLE_RRHH', 'ROLE_SUPERVISOR'] },
        loadChildren: () => import('@staff/attendances').then(m => m.ATTENDANCES_ROUTES)
      },
      {
        path: 'periods/:id/practitioners',
        canActivate: [RoleGuard],
        data: { roles: ['ROLE_ADMIN', 'ROLE_RRHH', 'ROLE_SUPERVISOR'] },
        loadComponent: () => import('./features/staff/period-assignments/feature-period-assignments/period-practitioners/period-practitioners.component')
          .then(m => m.PeriodPractitionersComponent)
      },
      {
        path: 'evaluation-criteria',
        canActivate: [RoleGuard],
        loadChildren: () => import('@staff/criteria').then(m => m.EVALUATION_CRITERIA_ROUTES)
      },
      {
        path: 'evaluations',
        canActivate: [RoleGuard],
        data: { roles: ['ROLE_ADMIN', 'ROLE_RRHH', 'ROLE_SUPERVISOR'] },
        loadChildren: () => import('@staff/evaluations').then(m => m.EVALUATIONS_ROUTES)
      },
      {
        path: 'holidays',
        canActivate: [RoleGuard],
        data: { roles: ['ROLE_ADMIN'] },
        loadComponent: () => import('./features/staff/holidays/feature-holidays/holiday-list/holiday-list.component')
          .then(m => m.HolidayListComponent)
      },
      {
        path: 'holidays/new',
        canActivate: [RoleGuard],
        data: { roles: ['ROLE_ADMIN'] },
        loadComponent: () => import('./features/staff/holidays/feature-holidays/holiday-form/holiday-form.component')
          .then(m => m.HolidayFormComponent)
      },
      {
        path: 'holidays/:id/edit',
        canActivate: [RoleGuard],
        data: { roles: ['ROLE_ADMIN'] },
        loadComponent: () => import('./features/staff/holidays/feature-holidays/holiday-form/holiday-form.component')
          .then(m => m.HolidayFormComponent)
      },
    ]
  },

  {
    path: 'practitioner',
    canActivate: [RoleGuard],
    data: { roles: ['ROLE_PRACTICANTE'] },
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { 
        path: 'dashboard', 
        loadComponent: () => import('./features/practitioner/dashboard/practitioner-dashboard.component').then(m => m.PractitionerDashboardComponent) 
      }
    ]
  },

  { path: '**', redirectTo: 'auth/login' }
];