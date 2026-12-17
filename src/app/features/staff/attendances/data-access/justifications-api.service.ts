import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';

import { environment } from '@env';
import { Justification, JustificationDTO } from './justification.model';
import { toJustificationModel } from '../util/justification.mapper';

@Injectable({ providedIn: 'root' })
export class JustificationsApiService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/justificaciones`;
  private fileBaseUrl = environment.fileBaseUrl;

  async list(): Promise<Justification[]> {
    const dtos = await firstValueFrom(this.http.get<JustificationDTO[]>(this.apiUrl));
    return dtos.map(d => toJustificationModel(d, this.fileBaseUrl));
  }

  async listPending(): Promise<Justification[]> {
    const dtos = await firstValueFrom(
      this.http.get<JustificationDTO[]>(`${this.apiUrl}/pendientes`)
    );
    return dtos.map(d => toJustificationModel(d, this.fileBaseUrl));
  }

  async listByAttendance(attendanceId: string): Promise<Justification[]> {
    const dtos = await firstValueFrom(
      this.http.get<JustificationDTO[]>(`${this.apiUrl}/asistencia/${attendanceId}`)
    );
    return dtos.map(d => toJustificationModel(d, this.fileBaseUrl));
  }

  async upload(
    attendanceId: string,
    type: string,
    description: string,
    file?: File | null
  ): Promise<Justification> {
    const formData = new FormData();
    formData.append('asistenciaId', attendanceId);
    formData.append('tipo', type);
    formData.append('descripcion', description);
    if (file) formData.append('file', file);

    const dto = await firstValueFrom(
      this.http.post<JustificationDTO>(`${this.apiUrl}/upload`, formData)
    );
    return toJustificationModel(dto, this.fileBaseUrl);
  }

  async approve(id: string): Promise<Justification> {
    const dto = await firstValueFrom(
      this.http.post<JustificationDTO>(`${this.apiUrl}/${id}/aprobar`, {})
    );
    return toJustificationModel(dto, this.fileBaseUrl);
  }

  async reject(id: string, reason: string): Promise<Justification> {
    const dto = await firstValueFrom(
      this.http.post<JustificationDTO>(`${this.apiUrl}/${id}/rechazar`, { motivo: reason })
    );
    return toJustificationModel(dto, this.fileBaseUrl);
  }

  async remove(id: string): Promise<void> {
    await firstValueFrom(this.http.delete<void>(`${this.apiUrl}/${id}`));
  }
}