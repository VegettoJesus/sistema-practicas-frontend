import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Practitioner, PractitionerPayload } from './practitioner.model';

@Injectable({ providedIn: 'root' })
export class PractitionersApiService {
  private http = inject(HttpClient);
  private apiUrl = 'http://localhost:8080/api/practicantes';

  list(): Observable<Practitioner[]> {
    return this.http.get<Practitioner[]>(this.apiUrl);
  }

  getById(id: string): Observable<Practitioner> {
    return this.http.get<Practitioner>(`${this.apiUrl}/${id}`);
  }

  create(payload: PractitionerPayload): Observable<Practitioner> {
    return this.http.post<Practitioner>(this.apiUrl, payload);
  }

  update(id: string, payload: PractitionerPayload): Observable<Practitioner> {
    return this.http.put<Practitioner>(`${this.apiUrl}/${id}`, payload);
  }

  remove(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  getRegistredUserIds(): Observable<string[]> {
    return this.http.get<string[]>(`${this.apiUrl}/usuario-ids`);
  }
}