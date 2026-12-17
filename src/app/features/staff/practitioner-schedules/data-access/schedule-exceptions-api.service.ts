import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { environment } from '@env';
import {
  ScheduleException, ScheduleExceptionDTO, ScheduleExceptionPayload
} from './schedule.model';
import {
  toScheduleExceptionModel, toScheduleExceptionDTO
} from '../util/schedule-exception.mapper';

@Injectable({ providedIn: 'root' })
export class ScheduleExceptionsApiService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/horarios-excepciones`;

  async listByPractitioner(practitionerId: string): Promise<ScheduleException[]> {
    const dtos = await firstValueFrom(
      this.http.get<ScheduleExceptionDTO[]>(`${this.apiUrl}/practicante/${practitionerId}`)
    );
    return dtos.map(toScheduleExceptionModel);
  }

  async create(payload: ScheduleExceptionPayload): Promise<ScheduleException> {
    const dto = await firstValueFrom(
      this.http.post<ScheduleExceptionDTO>(this.apiUrl, toScheduleExceptionDTO(payload))
    );
    return toScheduleExceptionModel(dto);
  }

  async update(id: string, payload: ScheduleExceptionPayload): Promise<ScheduleException> {
    const dto = await firstValueFrom(
      this.http.put<ScheduleExceptionDTO>(`${this.apiUrl}/${id}`, toScheduleExceptionDTO(payload))
    );
    return toScheduleExceptionModel(dto);
  }

  async remove(id: string): Promise<void> {
    await firstValueFrom(this.http.delete<void>(`${this.apiUrl}/${id}`));
  }
}