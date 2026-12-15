import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { Institute, InstituteDTO, InstitutePayload } from './institute.model';
import { toInstituteModel, toInstituteDTO } from '../util/institute.mapper';

@Injectable({ providedIn: 'root' })
export class InstitutesApiService {
  private http = inject(HttpClient);
  private apiUrl = 'http://localhost:8080/api/institutos';

  list(): Observable<Institute[]> {
    return this.http.get<InstituteDTO[]>(this.apiUrl)
      .pipe(map(dtos => dtos.map(toInstituteModel)));
  }

  listActive(): Observable<Institute[]> {
    return this.http.get<InstituteDTO[]>(`${this.apiUrl}/activos`)
      .pipe(map(dtos => dtos.map(toInstituteModel)));
  }

  getById(id: string): Observable<Institute> {
    return this.http.get<InstituteDTO>(`${this.apiUrl}/${id}`)
      .pipe(map(toInstituteModel));
  }

  create(payload: InstitutePayload): Observable<Institute> {
    return this.http.post<InstituteDTO>(this.apiUrl, toInstituteDTO(payload))
      .pipe(map(toInstituteModel));
  }

  update(id: string, payload: InstitutePayload): Observable<Institute> {
    return this.http.put<InstituteDTO>(`${this.apiUrl}/${id}`, toInstituteDTO(payload))
      .pipe(map(toInstituteModel));
  }

  remove(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}