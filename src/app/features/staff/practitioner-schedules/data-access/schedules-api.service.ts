import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { environment } from '@env';
import { Schedule, ScheduleDTO, SchedulePayload } from './schedule.model';
import { toScheduleModel, toScheduleDTO } from '../util/schedule.mapper';

@Injectable({ providedIn: 'root' })
export class SchedulesApiService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/horarios`;

  async listByPractitioner(practitionerId: string): Promise<Schedule[]> {
    const dtos = await firstValueFrom(
      this.http.get<ScheduleDTO[]>(`${this.apiUrl}/practicante/${practitionerId}`)
    );
    return dtos.map(toScheduleModel);
  }

  async create(payload: SchedulePayload): Promise<Schedule> {
    const dto = await firstValueFrom(
      this.http.post<ScheduleDTO>(this.apiUrl, toScheduleDTO(payload))
    );
    return toScheduleModel(dto);
  }

  async update(id: string, payload: SchedulePayload): Promise<Schedule> {
    const dto = await firstValueFrom(
      this.http.put<ScheduleDTO>(`${this.apiUrl}/${id}`, toScheduleDTO(payload))
    );
    return toScheduleModel(dto);
  }

  async remove(id: string): Promise<void> {
    await firstValueFrom(this.http.delete<void>(`${this.apiUrl}/${id}`));
  }
}