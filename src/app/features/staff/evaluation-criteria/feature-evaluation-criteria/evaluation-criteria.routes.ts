import { Routes } from '@angular/router';
import { CriteriaStore } from '../data-access/criteria-store.service';
import { RoleGuard } from '@core/guards/role.guard';

export const EVALUATION_CRITERIA_ROUTES: Routes = [
  {
    path: '',
    providers: [CriteriaStore],
    children: [
        {
        path: '',
        loadComponent: () => import('./criterion-list/criterion-list.component').then(m => m.CriterionListComponent)
        },
        {
        path: 'new',
        canActivate: [RoleGuard],
        data: { roles: ['ROLE_ADMIN', 'ROLE_RRHH'] },
        loadComponent: () => import('./criterion-form/criterion-form.component').then(m => m.CriterionFormComponent)
        },
        {
        path: ':id/edit',
        canActivate: [RoleGuard],
        data: { roles: ['ROLE_ADMIN', 'ROLE_RRHH'] },
        loadComponent: () => import('./criterion-form/criterion-form.component').then(m => m.CriterionFormComponent)
        }
    ]
    }
];