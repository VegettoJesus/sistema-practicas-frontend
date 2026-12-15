import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import {
  DocumentType, DocumentTypeDTO, DocumentTypePayload
} from './document-type.model';
import { toDocumentTypeModel, toDocumentTypeDTO } from '../util/document-type.mapper';

@Injectable({ providedIn: 'root' })
export class DocumentTypesApiService {
  private http = inject(HttpClient);
  private apiUrl = 'http://localhost:8080/api/tipos-documentos';

  list(): Observable<DocumentType[]> {
    return this.http.get<DocumentTypeDTO[]>(this.apiUrl)
      .pipe(map(dtos => dtos.map(toDocumentTypeModel)));
  }

  listActive(): Observable<DocumentType[]> {
    return this.http.get<DocumentTypeDTO[]>(`${this.apiUrl}/activos`)
      .pipe(map(dtos => dtos.map(toDocumentTypeModel)));
  }

  getById(id: string): Observable<DocumentType> {
    return this.http.get<DocumentTypeDTO>(`${this.apiUrl}/${id}`)
      .pipe(map(toDocumentTypeModel));
  }

  create(payload: DocumentTypePayload): Observable<DocumentType> {
    return this.http.post<DocumentTypeDTO>(this.apiUrl, toDocumentTypeDTO(payload))
      .pipe(map(toDocumentTypeModel));
  }

  update(id: string, payload: DocumentTypePayload): Observable<DocumentType> {
    return this.http.put<DocumentTypeDTO>(`${this.apiUrl}/${id}`, toDocumentTypeDTO(payload))
      .pipe(map(toDocumentTypeModel));
  }

  remove(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}