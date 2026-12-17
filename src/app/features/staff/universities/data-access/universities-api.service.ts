import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { environment } from '@env';
import { University, UniversityDTO, UniversityPayload } from './university.model';
import { toUniversityModel, toUniversityDTO } from '../util/university.mapper';

@Injectable({ providedIn: 'root' })
export class UniversitiesApiService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/universidades`;

  async list(): Promise<University[]> {
    const dtos = await firstValueFrom(this.http.get<UniversityDTO[]>(this.apiUrl));
    return dtos.map(toUniversityModel);
  }

  async getById(id: string): Promise<University> {
    const dto = await firstValueFrom(this.http.get<UniversityDTO>(`${this.apiUrl}/${id}`));
    return toUniversityModel(dto);
  }

  async create(payload: UniversityPayload): Promise<University> {
    const dto = await firstValueFrom(
      this.http.post<UniversityDTO>(this.apiUrl, toUniversityDTO(payload))
    );
    return toUniversityModel(dto);
  }

  async update(id: string, payload: UniversityPayload): Promise<University> {
    const dto = await firstValueFrom(
      this.http.put<UniversityDTO>(`${this.apiUrl}/${id}`, toUniversityDTO(payload))
    );
    return toUniversityModel(dto);
  }

  async remove(id: string): Promise<void> {
    await firstValueFrom(this.http.delete<void>(`${this.apiUrl}/${id}`));
  }
}