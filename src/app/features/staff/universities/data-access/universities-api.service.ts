import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { University, UniversityDTO, UniversityPayload } from './university.model';
import { toUniversityModel, toUniversityDTO } from '../util/university.mapper';

@Injectable({ providedIn: 'root' })
export class UniversitiesApiService {
  private http = inject(HttpClient);
  private apiUrl = 'http://localhost:8080/api/universidades';

  list(): Observable<University[]> {
    return this.http.get<UniversityDTO[]>(this.apiUrl)
      .pipe(map(dtos => dtos.map(toUniversityModel)));
  }

  getById(id: string): Observable<University> {
    return this.http.get<UniversityDTO>(`${this.apiUrl}/${id}`)
      .pipe(map(toUniversityModel));
  }

  create(payload: UniversityPayload): Observable<University> {
    return this.http.post<UniversityDTO>(this.apiUrl, toUniversityDTO(payload))
      .pipe(map(toUniversityModel));
  }

  update(id: string, payload: UniversityPayload): Observable<University> {
    return this.http.put<UniversityDTO>(`${this.apiUrl}/${id}`, toUniversityDTO(payload))
      .pipe(map(toUniversityModel));
  }

  remove(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}