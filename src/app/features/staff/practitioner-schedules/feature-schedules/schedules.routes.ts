import { Routes } from '@angular/router';
import { SchedulesStore } from '../data-access/schedules-store.service';

export const SCHEDULES_ROUTES: Routes = [
  {
    path: '',
    providers: [SchedulesStore],
    loadComponent: () =>
      import('./schedule-page/schedule-page.component')
        .then(m => m.SchedulePageComponent)
  }
];