import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';

import { environment } from '@env';
import { Note, NoteBulkItem, NoteBulkPayload, NoteDTO } from './note.model';
import { toNoteModel } from '../util/note.mapper';

@Injectable({ providedIn: 'root' })
export class NotesApiService {
  private http = inject(HttpClient);
  private baseUrl = `${environment.apiUrl}`;

  async listByEvaluation(evaluationId: string): Promise<Note[]> {
    const dtos = await firstValueFrom(
      this.http.get<NoteDTO[]>(`${this.baseUrl}/evaluaciones/${evaluationId}/notas`)
    );
    return dtos.map(toNoteModel);
  }

  async saveBulk(evaluationId: string, items: NoteBulkItem[]): Promise<Note[]> {
    const payload: NoteBulkPayload = { evaluationId, items };
    const dtos = await firstValueFrom(
      this.http.post<NoteDTO[]>(
        `${this.baseUrl}/evaluaciones/${evaluationId}/notas/bulk`,
        {
          evaluacionId: evaluationId,
          items: payload.items.map(i => ({
            criterioId: i.criterionId,
            puntaje: i.score
          }))
        }
      )
    );
    return dtos.map(toNoteModel);
  }

  async getAverage(evaluationId: string): Promise<number> {
    return firstValueFrom(
      this.http.get<number>(`${this.baseUrl}/evaluaciones/${evaluationId}/notas/promedio`)
    );
  }
}