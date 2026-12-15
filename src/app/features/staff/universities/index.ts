export { UNIVERSITIES_ROUTES } from './feature-universities';
export { UniversityListComponent, UniversityFormComponent } from './feature-universities';

export { UniversitiesStore } from './data-access/universities-store.service';
export { UniversitiesApiService } from './data-access/universities-api.service';
export type { University, UniversityDTO, UniversityPayload } from './data-access/university.model';

export { filterUniversities } from './util/university-filter.util';

export { UniversityStatusPillComponent } from './ui';