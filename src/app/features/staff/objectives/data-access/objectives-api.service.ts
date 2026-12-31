import { Injectable, inject } from '@angular/core';
import { HttpClient, httpResource } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { environment } from '@env';

import {
  Objective, ObjectiveDTO, ObjectivePayload,
  ObjectiveFile, ObjectiveFileDTO,
  ObjectiveComment, ObjectiveCommentDTO,
  ObjectiveStatus
} from './objective.model';
import {
  toObjectiveModel, toObjectiveDTO,
  toFileModel, toCommentModel
} from '../util/objective.mapper';

@Injectable({ providedIn: 'root' })
export class ObjectivesApiService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/objetivos`;

  readonly objectivesResource = httpResource<ObjectiveDTO[]>(() => ({
    url: this.apiUrl
  }));

  async list(): Promise<Objective[]> {
    const dtos = await firstValueFrom(this.http.get<ObjectiveDTO[]>(this.apiUrl));
    return dtos.map(toObjectiveModel);
  }

  async getById(id: string): Promise<Objective> {
    const dto = await firstValueFrom(this.http.get<ObjectiveDTO>(`${this.apiUrl}/${id}`));
    return toObjectiveModel(dto);
  }

  async create(payload: ObjectivePayload): Promise<Objective> {
    const dto = await firstValueFrom(
      this.http.post<ObjectiveDTO>(this.apiUrl, toObjectiveDTO(payload))
    );
    return toObjectiveModel(dto);
  }

  async update(id: string, payload: ObjectivePayload): Promise<Objective> {
    const dto = await firstValueFrom(
      this.http.put<ObjectiveDTO>(`${this.apiUrl}/${id}`, toObjectiveDTO(payload))
    );
    return toObjectiveModel(dto);
  }

  async remove(id: string): Promise<void> {
    await firstValueFrom(this.http.delete<void>(`${this.apiUrl}/${id}`));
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

  async replaceFile(objetivoId: string, archivoId: string, file: File): Promise<ObjectiveFile> {
    const form = new FormData();
    form.append('file', file);
    const dto = await firstValueFrom(
      this.http.put<ObjectiveFileDTO>(
        `${this.apiUrl}/${objetivoId}/archivos/${archivoId}/replace`,
        form
      )
    );
    return toFileModel(dto);
  }

  async deleteFile(objetivoId: string, archivoId: string): Promise<void> {
    await firstValueFrom(
      this.http.delete<void>(`${this.apiUrl}/${objetivoId}/archivos/${archivoId}`)
    );
  }

  publicFileUrl(archivoUrl: string): string {
    return `${environment.fileBaseUrl}${archivoUrl}`;
  }

  async grade(id: string, grade: number, status?: ObjectiveStatus): Promise<Objective> {
    const body: any = { calificacion: grade };
    if (status) body.estado = status;
    const dto = await firstValueFrom(
      this.http.post<ObjectiveDTO>(`${this.apiUrl}/${id}/calificar`, body)
    );
    return toObjectiveModel(dto);
  }
}