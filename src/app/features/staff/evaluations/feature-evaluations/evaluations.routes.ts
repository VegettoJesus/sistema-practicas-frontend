import { Routes } from '@angular/router';
import { EvaluationsStore } from '../data-access/evaluations-store.service';

export const EVALUATIONS_ROUTES: Routes = [
  {
    path: '',
    providers: [EvaluationsStore],
    children: [
      {
        path: '',
        loadComponent: () =>
          import('./evaluation-list/evaluation-list.component')
            .then(m => m.EvaluationListComponent)
      },
      {
        path: 'new',
        loadComponent: () =>
          import('./evaluation-form/evaluation-form.component')
            .then(m => m.EvaluationFormComponent)
      },
      {
        path: ':id',
        loadComponent: () =>
          import('./evaluation-detail/evaluation-detail.component')
            .then(m => m.EvaluationDetailComponent)
      },
      {
        path: ':id/edit',
        loadComponent: () =>
          import('./evaluation-form/evaluation-form.component')
            .then(m => m.EvaluationFormComponent)
      }
    ]
  }
];