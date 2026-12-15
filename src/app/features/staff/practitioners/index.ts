export { PRACTITIONERS_ROUTES } from './feature-practitioners';
export { PractitionerListComponent, PractitionerFormComponent } from './feature-practitioners';

export { PractitionersStore } from './data-access/practitioners-store.service';
export { PractitionersApiService } from './data-access/practitioners-api.service';
export { CatalogApiService } from './data-access/catalog-api.service';

export type {
  Practitioner,
  PractitionerPayload,
  PracticeType,
  PractitionerStatus,
  EvaluationFrequency
} from './data-access/practitioner.model';
export type { CatalogItem, UsuarioSummary } from './data-access/catalog.model';

export {
  filterPractitioners
} from './util/practitioner-filter.util';
export {
  practitionerStatusClass,
  practitionerTypeLabel,
  practitionerTypeIsPro,
  initialsFromName
} from './util/practitioner-status.util';

export {
  PractitionerStatusPillComponent,
  PractitionerTypePillComponent
} from './ui';