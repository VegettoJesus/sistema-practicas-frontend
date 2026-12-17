import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';

import { environment } from '@env';
import { Evaluation, EvaluationDTO, EvaluationPayload } from './evaluation.model';
import { toEvaluationModel, toEvaluationDTO } from '../util/evaluation.mapper';

@Injectable({ providedIn: 'root' })
export class EvaluationsApiService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/evaluaciones`;

  async list(): Promise<Evaluation[]> {
    const dtos = await firstValueFrom(this.http.get<EvaluationDTO[]>(this.apiUrl));
    return dtos.map(toEvaluationModel);
  }

  async listByPractitioner(practitionerId: string): Promise<Evaluation[]> {
    const dtos = await firstValueFrom(
      this.http.get<EvaluationDTO[]>(`${this.apiUrl}/practicante/${practitionerId}`)
    );
    return dtos.map(toEvaluationModel);
  }

  async getById(id: string): Promise<Evaluation> {
    const dto = await firstValueFrom(this.http.get<EvaluationDTO>(`${this.apiUrl}/${id}`));
    return toEvaluationModel(dto);
  }

  async create(payload: EvaluationPayload): Promise<Evaluation> {
    const dto = await firstValueFrom(
      this.http.post<EvaluationDTO>(this.apiUrl, toEvaluationDTO(payload))
    );
    return toEvaluationModel(dto);
  }

  async update(id: string, payload: EvaluationPayload): Promise<Evaluation> {
    const dto = await firstValueFrom(
      this.http.put<EvaluationDTO>(`${this.apiUrl}/${id}`, toEvaluationDTO(payload))
    );
    return toEvaluationModel(dto);
  }

  async finalize(id: string): Promise<Evaluation> {
    const dto = await firstValueFrom(
      this.http.post<EvaluationDTO>(`${this.apiUrl}/${id}/finalizar`, {})
    );
    return toEvaluationModel(dto);
  }

  async annul(id: string): Promise<Evaluation> {
    const dto = await firstValueFrom(
      this.http.post<EvaluationDTO>(`${this.apiUrl}/${id}/anular`, {})
    );
    return toEvaluationModel(dto);
  }

  async remove(id: string): Promise<void> {
    await firstValueFrom(this.http.delete<void>(`${this.apiUrl}/${id}`));
  }
}