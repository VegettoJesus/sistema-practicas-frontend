import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { Criterion, CriterionDTO, CriterionPayload } from './criterion.model';
import { toCriterionModel, toCriterionDTO } from '../util/criterion.mapper';

@Injectable({ providedIn: 'root' })
export class CriteriaApiService {
  private http = inject(HttpClient);
  private apiUrl = 'http://localhost:8080/api/criterios-evaluacion';

  list(): Observable<Criterion[]> {
    return this.http.get<CriterionDTO[]>(this.apiUrl)
      .pipe(map(dtos => dtos.map(toCriterionModel)));
  }

  listByArea(areaId: string): Observable<Criterion[]> {
    return this.http.get<CriterionDTO[]>(`${this.apiUrl}/area/${areaId}`)
      .pipe(map(dtos => dtos.map(toCriterionModel)));
  }

  listGlobal(): Observable<Criterion[]> {
    return this.http.get<CriterionDTO[]>(`${this.apiUrl}/globales`)
      .pipe(map(dtos => dtos.map(toCriterionModel)));
  }

  getById(id: string): Observable<Criterion> {
    return this.http.get<CriterionDTO>(`${this.apiUrl}/${id}`)
      .pipe(map(toCriterionModel));
  }

  create(payload: CriterionPayload): Observable<Criterion> {
    return this.http.post<CriterionDTO>(this.apiUrl, toCriterionDTO(payload))
      .pipe(map(toCriterionModel));
  }

  update(id: string, payload: CriterionPayload): Observable<Criterion> {
    return this.http.put<CriterionDTO>(`${this.apiUrl}/${id}`, toCriterionDTO(payload))
      .pipe(map(toCriterionModel));
  }

  remove(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}