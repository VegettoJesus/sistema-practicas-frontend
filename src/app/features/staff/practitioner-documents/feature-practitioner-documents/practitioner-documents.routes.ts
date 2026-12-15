import { Routes } from '@angular/router';
import { PractitionerDocumentsStore } from '../data-access/practitioner-documents-store.service';

export const PRACTITIONER_DOCUMENTS_ROUTES: Routes = [
  {
    path: '',
    providers: [PractitionerDocumentsStore],
    children: [
      {
        path: '',
        loadComponent: () =>
          import('./practitioner-document-list/practitioner-document-list.component')
            .then(m => m.PractitionerDocumentListComponent)
      },
      {
        path: 'new',
        loadComponent: () =>
          import('./practitioner-document-form/practitioner-document-form.component')
            .then(m => m.PractitionerDocumentFormComponent)
      },
      {
        path: ':id/edit',
        loadComponent: () =>
          import('./practitioner-document-form/practitioner-document-form.component')
            .then(m => m.PractitionerDocumentFormComponent)
      }
    ]
  }
];