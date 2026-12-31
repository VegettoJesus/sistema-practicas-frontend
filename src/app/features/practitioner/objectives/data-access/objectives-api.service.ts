import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { environment } from '@env';

import {
  Objective, ObjectiveDTO, ObjectiveFile, ObjectiveFileDTO,
  ObjectiveComment, ObjectiveCommentDTO
} from './objective.model';
import { toObjectiveModel, toFileModel, toCommentModel } from '../util/objective.mapper';

@Injectable({ providedIn: 'root' })
export class ObjectivesApiService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/objetivos`;

  async list(): Promise<Objective[]> {
    const dtos = await firstValueFrom(this.http.get<ObjectiveDTO[]>(this.apiUrl));
    return dtos.map(toObjectiveModel);
  }

  async getById(id: string): Promise<Objective> {
    const dto = await firstValueFrom(this.http.get<ObjectiveDTO>(`${this.apiUrl}/${id}`));
    return toObjectiveModel(dto);
  }

  async toggleChecklist(objetivoId: string, itemId: string, completed: boolean): Promise<Objective> {
    const dto = await firstValueFrom(
      this.http.patch<ObjectiveDTO>(
        `${this.apiUrl}/${objetivoId}/checklist/${itemId}`,
        null,
        { params: { completado: completed } }
      )
    );
    return toObjectiveModel(dto);
  }

  async comment(objetivoId: string, content: string): Promise<ObjectiveComment> {
    const dto = await firstValueFrom(
      this.http.post<ObjectiveCommentDTO>(
        `${this.apiUrl}/${objetivoId}/comentarios`,
        { contenido: content }
      )
    );
    return toCommentModel(dto);
  }

  async uploadFile(objetivoId: string, file: File): Promise<ObjectiveFile> {
    const form = new FormData();
    form.append('file', file);
    const dto = await firstValueFrom(
      this.http.post<ObjectiveFileDTO>(`${this.apiUrl}/${objetivoId}/archivos`, form)
    );
    return toFileModel(dto);
  }

  publicFileUrl(archivoUrl: string): string {
    return `${environment.fileBaseUrl}${archivoUrl}`;
  }
}