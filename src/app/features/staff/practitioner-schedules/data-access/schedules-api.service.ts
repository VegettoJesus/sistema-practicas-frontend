import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { Schedule, ScheduleDTO, SchedulePayload } from './schedule.model';
import { toScheduleModel, toScheduleDTO } from '../util/schedule.mapper';

@Injectable({ providedIn: 'root' })
export class SchedulesApiService {
  private http = inject(HttpClient);
  private apiUrl = 'http://localhost:8080/api/horarios';

  listByPractitioner(practitionerId: string): Observable<Schedule[]> {
    return this.http.get<ScheduleDTO[]>(`${this.apiUrl}/practicante/${practitionerId}`)
      .pipe(map(dtos => dtos.map(toScheduleModel)));
  }

  create(payload: SchedulePayload): Observable<Schedule> {
    return this.http.post<ScheduleDTO>(this.apiUrl, toScheduleDTO(payload))
      .pipe(map(toScheduleModel));
  }

  update(id: string, payload: SchedulePayload): Observable<Schedule> {
    return this.http.put<ScheduleDTO>(`${this.apiUrl}/${id}`, toScheduleDTO(payload))
      .pipe(map(toScheduleModel));
  }

  remove(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}