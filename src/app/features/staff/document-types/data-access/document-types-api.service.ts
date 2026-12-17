import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';

import { environment } from '@env';
import {
  DocumentType, DocumentTypeDTO, DocumentTypePayload
} from './document-type.model';
import { toDocumentTypeModel, toDocumentTypeDTO } from '../util/document-type.mapper';

@Injectable({ providedIn: 'root' })
export class DocumentTypesApiService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/tipos-documentos`;

  async list(): Promise<DocumentType[]> {
    const dtos = await firstValueFrom(this.http.get<DocumentTypeDTO[]>(this.apiUrl));
    return dtos.map(toDocumentTypeModel);
  }

  async listActive(): Promise<DocumentType[]> {
    const dtos = await firstValueFrom(
      this.http.get<DocumentTypeDTO[]>(`${this.apiUrl}/activos`)
    );
    return dtos.map(toDocumentTypeModel);
  }

  async getById(id: string): Promise<DocumentType> {
    const dto = await firstValueFrom(this.http.get<DocumentTypeDTO>(`${this.apiUrl}/${id}`));
    return toDocumentTypeModel(dto);
  }

  async create(payload: DocumentTypePayload): Promise<DocumentType> {
    const dto = await firstValueFrom(
      this.http.post<DocumentTypeDTO>(this.apiUrl, toDocumentTypeDTO(payload))
    );
    return toDocumentTypeModel(dto);
  }

  async update(id: string, payload: DocumentTypePayload): Promise<DocumentType> {
    const dto = await firstValueFrom(
      this.http.put<DocumentTypeDTO>(`${this.apiUrl}/${id}`, toDocumentTypeDTO(payload))
    );
    return toDocumentTypeModel(dto);
  }

  async remove(id: string): Promise<void> {
    await firstValueFrom(this.http.delete<void>(`${this.apiUrl}/${id}`));
  }
}