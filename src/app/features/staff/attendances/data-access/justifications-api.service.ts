import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { Justification, JustificationDTO } from './justification.model';
import { toJustificationModel } from '../util/justification.mapper';

@Injectable({ providedIn: 'root' })
export class JustificationsApiService {
  private http = inject(HttpClient);
  private apiUrl = 'http://localhost:8080/api/justificaciones';
  private baseUrl = 'http://localhost:8080';

  list(): Observable<Justification[]> {
    return this.http.get<JustificationDTO[]>(this.apiUrl)
      .pipe(map(dtos => dtos.map(d => toJustificationModel(d, this.baseUrl))));
  }

  listPending(): Observable<Justification[]> {
    return this.http.get<JustificationDTO[]>(`${this.apiUrl}/pendientes`)
      .pipe(map(dtos => dtos.map(d => toJustificationModel(d, this.baseUrl))));
  }

  listByAttendance(attendanceId: string): Observable<Justification[]> {
    return this.http.get<JustificationDTO[]>(`${this.apiUrl}/asistencia/${attendanceId}`)
      .pipe(map(dtos => dtos.map(d => toJustificationModel(d, this.baseUrl))));
  }

  upload(attendanceId: string, type: string, description: string, file?: File | null): Observable<Justification> {
    const formData = new FormData();
    formData.append('asistenciaId', attendanceId);
    formData.append('tipo', type);
    formData.append('descripcion', description);
    if (file) formData.append('file', file);

    return this.http.post<JustificationDTO>(`${this.apiUrl}/upload`, formData)
      .pipe(map(dto => toJustificationModel(dto, this.baseUrl)));
  }

  approve(id: string): Observable<Justification> {
    return this.http.post<JustificationDTO>(`${this.apiUrl}/${id}/aprobar`, {})
      .pipe(map(dto => toJustificationModel(dto, this.baseUrl)));
  }

  reject(id: string, reason: string): Observable<Justification> {
    return this.http.post<JustificationDTO>(`${this.apiUrl}/${id}/rechazar`, { motivo: reason })
      .pipe(map(dto => toJustificationModel(dto, this.baseUrl)));
  }

  remove(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}