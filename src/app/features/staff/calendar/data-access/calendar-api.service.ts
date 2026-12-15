import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import {
  CalendarEntry, CalendarDTO, CalendarPayload
} from './calendar.model';
import { toCalendarModel, toCalendarDTO } from '../util/calendar.mapper';

@Injectable({ providedIn: 'root' })
export class CalendarApiService {
  private http = inject(HttpClient);
  private apiUrl = 'http://localhost:8080/api/calendario';

  list(): Observable<CalendarEntry[]> {
    return this.http.get<CalendarDTO[]>(this.apiUrl)
      .pipe(map(dtos => dtos.map(toCalendarModel)));
  }

  getById(id: string): Observable<CalendarEntry> {
    return this.http.get<CalendarDTO>(`${this.apiUrl}/${id}`)
      .pipe(map(toCalendarModel));
  }

  create(payload: CalendarPayload): Observable<CalendarEntry> {
    return this.http.post<CalendarDTO>(this.apiUrl, toCalendarDTO(payload))
      .pipe(map(toCalendarModel));
  }

  update(id: string, payload: CalendarPayload): Observable<CalendarEntry> {
    return this.http.put<CalendarDTO>(`${this.apiUrl}/${id}`, toCalendarDTO(payload))
      .pipe(map(toCalendarModel));
  }

  remove(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}