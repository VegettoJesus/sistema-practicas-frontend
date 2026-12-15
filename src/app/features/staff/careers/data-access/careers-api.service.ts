import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { Career, CareerDTO, CareerPayload } from './career.model';
import { toCareerModel, toCareerDTO } from '../util/career.mapper';

@Injectable({ providedIn: 'root' })
export class CareersApiService {
  private http = inject(HttpClient);
  private apiUrl = 'http://localhost:8080/api/carreras';

  list(): Observable<Career[]> {
    return this.http.get<CareerDTO[]>(this.apiUrl)
      .pipe(map(dtos => dtos.map(toCareerModel)));
  }

  getById(id: string): Observable<Career> {
    return this.http.get<CareerDTO>(`${this.apiUrl}/${id}`)
      .pipe(map(toCareerModel));
  }

  create(payload: CareerPayload): Observable<Career> {
    return this.http.post<CareerDTO>(this.apiUrl, toCareerDTO(payload))
      .pipe(map(toCareerModel));
  }

  update(id: string, payload: CareerPayload): Observable<Career> {
    return this.http.put<CareerDTO>(`${this.apiUrl}/${id}`, toCareerDTO(payload))
      .pipe(map(toCareerModel));
  }

  remove(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}