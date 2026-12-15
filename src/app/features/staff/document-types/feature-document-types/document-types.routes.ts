import { Routes } from '@angular/router';
import { DocumentTypesStore } from '../data-access/document-types-store.service';

export const DOCUMENT_TYPES_ROUTES: Routes = [
  {
    path: '',
    providers: [DocumentTypesStore],
    children: [
      {
        path: '',
        loadComponent: () =>
          import('./document-type-list/document-type-list.component')
            .then(m => m.DocumentTypeListComponent)
      },
      {
        path: 'new',
        loadComponent: () =>
          import('./document-type-form/document-type-form.component')
            .then(m => m.DocumentTypeFormComponent)
      },
      {
        path: ':id/edit',
        loadComponent: () =>
          import('./document-type-form/document-type-form.component')
            .then(m => m.DocumentTypeFormComponent)
      }
    ]
  }
];