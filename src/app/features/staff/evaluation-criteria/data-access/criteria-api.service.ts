import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';

import { environment } from '@env';
import { Criterion, CriterionDTO, CriterionPayload } from './criterion.model';
import { toCriterionModel, toCriterionDTO } from '../util/criterion.mapper';

@Injectable({ providedIn: 'root' })
export class CriteriaApiService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/criterios-evaluacion`;

  async list(): Promise<Criterion[]> {
    const dtos = await firstValueFrom(this.http.get<CriterionDTO[]>(this.apiUrl));
    return dtos.map(toCriterionModel);
  }

  async listByArea(areaId: string): Promise<Criterion[]> {
    const dtos = await firstValueFrom(
      this.http.get<CriterionDTO[]>(`${this.apiUrl}/area/${areaId}`)
    );
    return dtos.map(toCriterionModel);
  }

  async listGlobal(): Promise<Criterion[]> {
    const dtos = await firstValueFrom(
      this.http.get<CriterionDTO[]>(`${this.apiUrl}/globales`)
    );
    return dtos.map(toCriterionModel);
  }

  async getById(id: string): Promise<Criterion> {
    const dto = await firstValueFrom(this.http.get<CriterionDTO>(`${this.apiUrl}/${id}`));
    return toCriterionModel(dto);
  }

  async create(payload: CriterionPayload): Promise<Criterion> {
    const dto = await firstValueFrom(
      this.http.post<CriterionDTO>(this.apiUrl, toCriterionDTO(payload))
    );
    return toCriterionModel(dto);
  }

  async update(id: string, payload: CriterionPayload): Promise<Criterion> {
    const dto = await firstValueFrom(
      this.http.put<CriterionDTO>(`${this.apiUrl}/${id}`, toCriterionDTO(payload))
    );
    return toCriterionModel(dto);
  }

  async remove(id: string): Promise<void> {
    await firstValueFrom(this.http.delete<void>(`${this.apiUrl}/${id}`));
  }
}