import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';

import { environment } from '@env';
import { Holiday, HolidayDTO, HolidayPayload } from './holiday.model';
import { toHolidayModel, toHolidayDTO } from '../util/holiday.mapper';

@Injectable({ providedIn: 'root' })
export class HolidaysApiService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/feriados`;

  async list(): Promise<Holiday[]> {
    const dtos = await firstValueFrom(this.http.get<HolidayDTO[]>(this.apiUrl));
    return dtos.map(toHolidayModel);
  }

  async listActive(): Promise<Holiday[]> {
    const dtos = await firstValueFrom(
      this.http.get<HolidayDTO[]>(`${this.apiUrl}/activos`)
    );
    return dtos.map(toHolidayModel);
  }

  async getById(id: string): Promise<Holiday> {
    const dto = await firstValueFrom(this.http.get<HolidayDTO>(`${this.apiUrl}/${id}`));
    return toHolidayModel(dto);
  }

  async create(payload: HolidayPayload): Promise<Holiday> {
    const dto = await firstValueFrom(
      this.http.post<HolidayDTO>(this.apiUrl, toHolidayDTO(payload))
    );
    return toHolidayModel(dto);
  }

  async update(id: string, payload: HolidayPayload): Promise<Holiday> {
    const dto = await firstValueFrom(
      this.http.put<HolidayDTO>(`${this.apiUrl}/${id}`, toHolidayDTO(payload))
    );
    return toHolidayModel(dto);
  }

  async remove(id: string): Promise<void> {
    await firstValueFrom(this.http.delete<void>(`${this.apiUrl}/${id}`));
  }
}