import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { PractitionerPeriod, PractitionerPeriodDTO } from './practitioner-period.model';
import { toPractitionerPeriodModel } from '../util/practitioner-period.mapper';

@Injectable({ providedIn: 'root' })
export class PractitionerPeriodApiService {
  private http = inject(HttpClient);
  private apiUrl = 'http://localhost:8080/api/practicante-periodos';

  listByPeriod(periodId: string): Observable<PractitionerPeriod[]> {
    return this.http.get<PractitionerPeriodDTO[]>(`${this.apiUrl}/periodo/${periodId}`)
      .pipe(map(dtos => dtos.map(toPractitionerPeriodModel)));
  }

  listByPractitioner(practitionerId: string): Observable<PractitionerPeriod[]> {
    return this.http.get<PractitionerPeriodDTO[]>(`${this.apiUrl}/practicante/${practitionerId}`)
      .pipe(map(dtos => dtos.map(toPractitionerPeriodModel)));
  }

  assign(practitionerId: string, periodId: string): Observable<PractitionerPeriod> {
    return this.http.post<PractitionerPeriodDTO>(this.apiUrl, {
      practicanteId: practitionerId,
      periodoId: periodId
    }).pipe(map(toPractitionerPeriodModel));
  }

  unassign(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}