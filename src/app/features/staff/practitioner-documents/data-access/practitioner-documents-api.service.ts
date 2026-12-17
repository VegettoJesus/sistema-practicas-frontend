import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';

import { environment } from '@env';
import {
  PractitionerDocument,
  PractitionerDocumentDTO,
  PractitionerDocumentPayload
} from './practitioner-document.model';
import { toDocumentModel, toDocumentDTO } from '../util/practitioner-document.mapper';

@Injectable({ providedIn: 'root' })
export class PractitionerDocumentsApiService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/documentos-practicante`;

  async list(): Promise<PractitionerDocument[]> {
    const dtos = await firstValueFrom(this.http.get<PractitionerDocumentDTO[]>(this.apiUrl));
    return dtos.map(toDocumentModel);
  }

  async listByPractitioner(practitionerId: string): Promise<PractitionerDocument[]> {
    const dtos = await firstValueFrom(
      this.http.get<PractitionerDocumentDTO[]>(`${this.apiUrl}/practicante/${practitionerId}`)
    );
    return dtos.map(toDocumentModel);
  }

  async getById(id: string): Promise<PractitionerDocument> {
    const dto = await firstValueFrom(this.http.get<PractitionerDocumentDTO>(`${this.apiUrl}/${id}`));
    return toDocumentModel(dto);
  }

  async create(payload: PractitionerDocumentPayload): Promise<PractitionerDocument> {
    const dto = await firstValueFrom(
      this.http.post<PractitionerDocumentDTO>(this.apiUrl, toDocumentDTO(payload))
    );
    return toDocumentModel(dto);
  }

  async update(id: string, payload: PractitionerDocumentPayload): Promise<PractitionerDocument> {
    const dto = await firstValueFrom(
      this.http.put<PractitionerDocumentDTO>(`${this.apiUrl}/${id}`, toDocumentDTO(payload))
    );
    return toDocumentModel(dto);
  }

  async remove(id: string): Promise<void> {
    await firstValueFrom(this.http.delete<void>(`${this.apiUrl}/${id}`));
  }

  async upload(practitionerId: string, documentTypeId: string, file: File): Promise<PractitionerDocument> {
    const formData = new FormData();
    formData.append('practicanteId', practitionerId);
    formData.append('tipoDocumentoId', documentTypeId);
    formData.append('file', file);
    const dto = await firstValueFrom(
      this.http.post<PractitionerDocumentDTO>(`${this.apiUrl}/upload`, formData)
    );
    return toDocumentModel(dto);
  }

  async replaceFile(id: string, file: File, active?: boolean): Promise<PractitionerDocument> {
    const formData = new FormData();
    formData.append('file', file);
    if (active !== undefined) formData.append('activo', String(active));
    const dto = await firstValueFrom(
      this.http.put<PractitionerDocumentDTO>(`${this.apiUrl}/${id}/replace-file`, formData)
    );
    return toDocumentModel(dto);
  }

  async approve(id: string): Promise<PractitionerDocument> {
    const dto = await firstValueFrom(
      this.http.post<PractitionerDocumentDTO>(`${this.apiUrl}/${id}/aprobar`, {})
    );
    return toDocumentModel(dto);
  }

  async reject(id: string, comment: string): Promise<PractitionerDocument> {
    const params = new HttpParams().set('comentario', comment);
    const dto = await firstValueFrom(
      this.http.post<PractitionerDocumentDTO>(`${this.apiUrl}/${id}/rechazar`, {}, { params })
    );
    return toDocumentModel(dto);
  }
}