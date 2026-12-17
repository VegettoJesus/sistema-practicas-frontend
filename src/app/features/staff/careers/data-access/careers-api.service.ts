import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';

import { environment } from '@env';
import { Career, CareerDTO, CareerPayload } from './career.model';
import { toCareerModel, toCareerDTO } from '../util/career.mapper';

@Injectable({ providedIn: 'root' })
export class CareersApiService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/carreras`;

  async list(): Promise<Career[]> {
    const dtos = await firstValueFrom(this.http.get<CareerDTO[]>(this.apiUrl));
    return dtos.map(toCareerModel);
  }

  async getById(id: string): Promise<Career> {
    const dto = await firstValueFrom(this.http.get<CareerDTO>(`${this.apiUrl}/${id}`));
    return toCareerModel(dto);
  }

  async create(payload: CareerPayload): Promise<Career> {
    const dto = await firstValueFrom(
      this.http.post<CareerDTO>(this.apiUrl, toCareerDTO(payload))
    );
    return toCareerModel(dto);
  }

  async update(id: string, payload: CareerPayload): Promise<Career> {
    const dto = await firstValueFrom(
      this.http.put<CareerDTO>(`${this.apiUrl}/${id}`, toCareerDTO(payload))
    );
    return toCareerModel(dto);
  }

  async remove(id: string): Promise<void> {
    await firstValueFrom(this.http.delete<void>(`${this.apiUrl}/${id}`));
  }
}