import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { Evaluation, EvaluationDTO, EvaluationPayload } from './evaluation.model';
import { toEvaluationModel, toEvaluationDTO } from '../util/evaluation.mapper';

@Injectable({ providedIn: 'root' })
export class EvaluationsApiService {
  private http = inject(HttpClient);
  private apiUrl = 'http://localhost:8080/api/evaluaciones';

  list(): Observable<Evaluation[]> {
    return this.http.get<EvaluationDTO[]>(this.apiUrl)
      .pipe(map(dtos => dtos.map(toEvaluationModel)));
  }

  listByPractitioner(practitionerId: string): Observable<Evaluation[]> {
    return this.http.get<EvaluationDTO[]>(`${this.apiUrl}/practicante/${practitionerId}`)
      .pipe(map(dtos => dtos.map(toEvaluationModel)));
  }

  getById(id: string): Observable<Evaluation> {
    return this.http.get<EvaluationDTO>(`${this.apiUrl}/${id}`)
      .pipe(map(toEvaluationModel));
  }

  create(payload: EvaluationPayload): Observable<Evaluation> {
    return this.http.post<EvaluationDTO>(this.apiUrl, toEvaluationDTO(payload))
      .pipe(map(toEvaluationModel));
  }

  update(id: string, payload: EvaluationPayload): Observable<Evaluation> {
    return this.http.put<EvaluationDTO>(`${this.apiUrl}/${id}`, toEvaluationDTO(payload))
      .pipe(map(toEvaluationModel));
  }

  finalize(id: string): Observable<Evaluation> {
    return this.http.post<EvaluationDTO>(`${this.apiUrl}/${id}/finalizar`, {})
      .pipe(map(toEvaluationModel));
  }

  annul(id: string): Observable<Evaluation> {
    return this.http.post<EvaluationDTO>(`${this.apiUrl}/${id}/anular`, {})
      .pipe(map(toEvaluationModel));
  }

  remove(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}