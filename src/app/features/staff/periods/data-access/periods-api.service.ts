import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';

import { environment } from '@env';
import { Period, PeriodDTO, PeriodPayload } from './period.model';
import { toPeriodModel, toPeriodDTO } from '../util/period.mapper';

@Injectable({ providedIn: 'root' })
export class PeriodsApiService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/periodos`;

  async list(): Promise<Period[]> {
    const dtos = await firstValueFrom(this.http.get<PeriodDTO[]>(this.apiUrl));
    return dtos.map(toPeriodModel);
  }

  async listActive(): Promise<Period[]> {
    const dtos = await firstValueFrom(
      this.http.get<PeriodDTO[]>(`${this.apiUrl}/activos`)
    );
    return dtos.map(toPeriodModel);
  }

  async getCurrent(): Promise<Period> {
    const dto = await firstValueFrom(this.http.get<PeriodDTO>(`${this.apiUrl}/actual`));
    return toPeriodModel(dto);
  }

  async getById(id: string): Promise<Period> {
    const dto = await firstValueFrom(this.http.get<PeriodDTO>(`${this.apiUrl}/${id}`));
    return toPeriodModel(dto);
  }

  async create(payload: PeriodPayload): Promise<Period> {
    const dto = await firstValueFrom(
      this.http.post<PeriodDTO>(this.apiUrl, toPeriodDTO(payload))
    );
    return toPeriodModel(dto);
  }

  async update(id: string, payload: PeriodPayload): Promise<Period> {
    const dto = await firstValueFrom(
      this.http.put<PeriodDTO>(`${this.apiUrl}/${id}`, toPeriodDTO(payload))
    );
    return toPeriodModel(dto);
  }

  async remove(id: string): Promise<void> {
    await firstValueFrom(this.http.delete<void>(`${this.apiUrl}/${id}`));
  }
}