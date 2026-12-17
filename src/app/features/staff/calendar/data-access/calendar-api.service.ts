import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';

import { environment } from '@env';
import { CalendarEntry, CalendarDTO, CalendarPayload } from './calendar.model';
import { toCalendarModel, toCalendarDTO } from '../util/calendar.mapper';

@Injectable({ providedIn: 'root' })
export class CalendarApiService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/calendario`;

  async list(): Promise<CalendarEntry[]> {
    const dtos = await firstValueFrom(this.http.get<CalendarDTO[]>(this.apiUrl));
    return dtos.map(toCalendarModel);
  }

  async getById(id: string): Promise<CalendarEntry> {
    const dto = await firstValueFrom(this.http.get<CalendarDTO>(`${this.apiUrl}/${id}`));
    return toCalendarModel(dto);
  }

  async create(payload: CalendarPayload): Promise<CalendarEntry> {
    const dto = await firstValueFrom(
      this.http.post<CalendarDTO>(this.apiUrl, toCalendarDTO(payload))
    );
    return toCalendarModel(dto);
  }

  async update(id: string, payload: CalendarPayload): Promise<CalendarEntry> {
    const dto = await firstValueFrom(
      this.http.put<CalendarDTO>(`${this.apiUrl}/${id}`, toCalendarDTO(payload))
    );
    return toCalendarModel(dto);
  }

  async remove(id: string): Promise<void> {
    await firstValueFrom(this.http.delete<void>(`${this.apiUrl}/${id}`));
  }
}