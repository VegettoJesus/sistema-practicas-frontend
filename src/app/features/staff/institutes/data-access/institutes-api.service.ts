import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';

import { environment } from '@env';
import { Institute, InstituteDTO, InstitutePayload } from './institute.model';
import { toInstituteModel, toInstituteDTO } from '../util/institute.mapper';

@Injectable({ providedIn: 'root' })
export class InstitutesApiService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/institutos`;

  async list(): Promise<Institute[]> {
    const dtos = await firstValueFrom(this.http.get<InstituteDTO[]>(this.apiUrl));
    return dtos.map(toInstituteModel);
  }

  async listActive(): Promise<Institute[]> {
    const dtos = await firstValueFrom(
      this.http.get<InstituteDTO[]>(`${this.apiUrl}/activos`)
    );
    return dtos.map(toInstituteModel);
  }

  async getById(id: string): Promise<Institute> {
    const dto = await firstValueFrom(this.http.get<InstituteDTO>(`${this.apiUrl}/${id}`));
    return toInstituteModel(dto);
  }

  async create(payload: InstitutePayload): Promise<Institute> {
    const dto = await firstValueFrom(
      this.http.post<InstituteDTO>(this.apiUrl, toInstituteDTO(payload))
    );
    return toInstituteModel(dto);
  }

  async update(id: string, payload: InstitutePayload): Promise<Institute> {
    const dto = await firstValueFrom(
      this.http.put<InstituteDTO>(`${this.apiUrl}/${id}`, toInstituteDTO(payload))
    );
    return toInstituteModel(dto);
  }

  async remove(id: string): Promise<void> {
    await firstValueFrom(this.http.delete<void>(`${this.apiUrl}/${id}`));
  }
}