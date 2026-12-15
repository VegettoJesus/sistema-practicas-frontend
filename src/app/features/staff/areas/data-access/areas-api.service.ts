import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { Area, AreaDTO, AreaPayload } from './area.model';
import { toAreaModel, toAreaDTO } from '../util/area.mapper';

@Injectable({ providedIn: 'root' })
export class AreasApiService {
  private http = inject(HttpClient);
  private apiUrl = 'http://localhost:8080/api/areas';

  list(): Observable<Area[]> {
    return this.http.get<AreaDTO[]>(this.apiUrl)
      .pipe(map(dtos => dtos.map(toAreaModel)));
  }

  getById(id: string): Observable<Area> {
    return this.http.get<AreaDTO>(`${this.apiUrl}/${id}`)
      .pipe(map(toAreaModel));
  }

  create(payload: AreaPayload): Observable<Area> {
    return this.http.post<AreaDTO>(this.apiUrl, toAreaDTO(payload))
      .pipe(map(toAreaModel));
  }

  update(id: string, payload: AreaPayload): Observable<Area> {
    return this.http.put<AreaDTO>(`${this.apiUrl}/${id}`, toAreaDTO(payload))
      .pipe(map(toAreaModel));
  }

  remove(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}