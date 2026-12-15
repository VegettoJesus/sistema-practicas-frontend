import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { Holiday, HolidayDTO, HolidayPayload } from './holiday.model';
import { toHolidayModel, toHolidayDTO } from '../util/holiday.mapper';

@Injectable({ providedIn: 'root' })
export class HolidaysApiService {
  private http = inject(HttpClient);
  private apiUrl = 'http://localhost:8080/api/feriados';

  list(): Observable<Holiday[]> {
    return this.http.get<HolidayDTO[]>(this.apiUrl)
      .pipe(map(dtos => dtos.map(toHolidayModel)));
  }

  listActive(): Observable<Holiday[]> {
    return this.http.get<HolidayDTO[]>(`${this.apiUrl}/activos`)
      .pipe(map(dtos => dtos.map(toHolidayModel)));
  }

  getById(id: string): Observable<Holiday> {
    return this.http.get<HolidayDTO>(`${this.apiUrl}/${id}`)
      .pipe(map(toHolidayModel));
  }

  create(payload: HolidayPayload): Observable<Holiday> {
    return this.http.post<HolidayDTO>(this.apiUrl, toHolidayDTO(payload))
      .pipe(map(toHolidayModel));
  }

  update(id: string, payload: HolidayPayload): Observable<Holiday> {
    return this.http.put<HolidayDTO>(`${this.apiUrl}/${id}`, toHolidayDTO(payload))
      .pipe(map(toHolidayModel));
  }

  remove(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}