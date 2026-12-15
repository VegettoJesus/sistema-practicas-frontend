import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import {
  ScheduleException, ScheduleExceptionDTO, ScheduleExceptionPayload
} from './schedule.model';
import { toScheduleExceptionModel, toScheduleExceptionDTO } from '../util/schedule-exception.mapper';

@Injectable({ providedIn: 'root' })
export class ScheduleExceptionsApiService {
  private http = inject(HttpClient);
  private apiUrl = 'http://localhost:8080/api/horarios-excepciones';

  listByPractitioner(practitionerId: string): Observable<ScheduleException[]> {
    return this.http.get<ScheduleExceptionDTO[]>(`${this.apiUrl}/practicante/${practitionerId}`)
      .pipe(map(dtos => dtos.map(toScheduleExceptionModel)));
  }

  create(payload: ScheduleExceptionPayload): Observable<ScheduleException> {
    return this.http.post<ScheduleExceptionDTO>(this.apiUrl, toScheduleExceptionDTO(payload))
      .pipe(map(toScheduleExceptionModel));
  }

  update(id: string, payload: ScheduleExceptionPayload): Observable<ScheduleException> {
    return this.http.put<ScheduleExceptionDTO>(`${this.apiUrl}/${id}`, toScheduleExceptionDTO(payload))
      .pipe(map(toScheduleExceptionModel));
  }

  remove(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}