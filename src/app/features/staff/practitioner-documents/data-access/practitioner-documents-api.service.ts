import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import {
  PractitionerDocument, PractitionerDocumentDTO, PractitionerDocumentPayload
} from './practitioner-document.model';
import { toDocumentModel, toDocumentDTO } from '../util/practitioner-document.mapper';

@Injectable({ providedIn: 'root' })
export class PractitionerDocumentsApiService {
  private http = inject(HttpClient);
  private apiUrl = 'http://localhost:8080/api/documentos-practicante';

  list(): Observable<PractitionerDocument[]> {
    return this.http.get<PractitionerDocumentDTO[]>(this.apiUrl)
      .pipe(map(dtos => dtos.map(toDocumentModel)));
  }

  listByPractitioner(practitionerId: string): Observable<PractitionerDocument[]> {
    return this.http.get<PractitionerDocumentDTO[]>(`${this.apiUrl}/practicante/${practitionerId}`)
      .pipe(map(dtos => dtos.map(toDocumentModel)));
  }

  getById(id: string): Observable<PractitionerDocument> {
    return this.http.get<PractitionerDocumentDTO>(`${this.apiUrl}/${id}`)
      .pipe(map(toDocumentModel));
  }

  create(payload: PractitionerDocumentPayload): Observable<PractitionerDocument> {
    return this.http.post<PractitionerDocumentDTO>(this.apiUrl, toDocumentDTO(payload))
      .pipe(map(toDocumentModel));
  }

  update(id: string, payload: PractitionerDocumentPayload): Observable<PractitionerDocument> {
    return this.http.put<PractitionerDocumentDTO>(`${this.apiUrl}/${id}`, toDocumentDTO(payload))
      .pipe(map(toDocumentModel));
  }

  remove(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  upload(practitionerId: string, documentTypeId: string, file: File): Observable<PractitionerDocument> {
    const formData = new FormData();
    formData.append('practicanteId', practitionerId);
    formData.append('tipoDocumentoId', documentTypeId);
    formData.append('file', file);
    return this.http.post<PractitionerDocumentDTO>(`${this.apiUrl}/upload`, formData)
      .pipe(map(toDocumentModel));
  }

  replaceFile(id: string, file: File, active?: boolean): Observable<PractitionerDocument> {
    const formData = new FormData();
    formData.append('file', file);
    if (active !== undefined) formData.append('activo', String(active));
    return this.http.put<PractitionerDocumentDTO>(`${this.apiUrl}/${id}/replace-file`, formData)
      .pipe(map(toDocumentModel));
  }

  approve(id: string): Observable<PractitionerDocument> {
    return this.http.post<PractitionerDocumentDTO>(`${this.apiUrl}/${id}/aprobar`, {})
      .pipe(map(toDocumentModel));
  }

  reject(id: string, comment: string): Observable<PractitionerDocument> {
    const params = new HttpParams().set('comentario', comment);
    return this.http.post<PractitionerDocumentDTO>(`${this.apiUrl}/${id}/rechazar`, {}, { params })
      .pipe(map(toDocumentModel));
  }
}