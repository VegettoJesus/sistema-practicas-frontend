import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { Period, PeriodDTO, PeriodPayload } from './period.model';
import { toPeriodModel, toPeriodDTO } from '../util/period.mapper';

@Injectable({ providedIn: 'root' })
export class PeriodsApiService {
  private http = inject(HttpClient);
  private apiUrl = 'http://localhost:8080/api/periodos';

  list(): Observable<Period[]> {
    return this.http.get<PeriodDTO[]>(this.apiUrl)
      .pipe(map(dtos => dtos.map(toPeriodModel)));
  }

  listActive(): Observable<Period[]> {
    return this.http.get<PeriodDTO[]>(`${this.apiUrl}/activos`)
      .pipe(map(dtos => dtos.map(toPeriodModel)));
  }

  getCurrent(): Observable<Period> {
    return this.http.get<PeriodDTO>(`${this.apiUrl}/actual`)
      .pipe(map(toPeriodModel));
  }

  getById(id: string): Observable<Period> {
    return this.http.get<PeriodDTO>(`${this.apiUrl}/${id}`)
      .pipe(map(toPeriodModel));
  }

  create(payload: PeriodPayload): Observable<Period> {
    return this.http.post<PeriodDTO>(this.apiUrl, toPeriodDTO(payload))
      .pipe(map(toPeriodModel));
  }

  update(id: string, payload: PeriodPayload): Observable<Period> {
    return this.http.put<PeriodDTO>(`${this.apiUrl}/${id}`, toPeriodDTO(payload))
      .pipe(map(toPeriodModel));
  }

  remove(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}