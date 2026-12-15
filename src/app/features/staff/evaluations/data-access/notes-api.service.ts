import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { Note, NoteBulkItem, NoteBulkPayload, NoteDTO } from './note.model';
import { toNoteModel } from '../util/note.mapper';

@Injectable({ providedIn: 'root' })
export class NotesApiService {
  private http = inject(HttpClient);
  private baseUrl = 'http://localhost:8080/api';

  listByEvaluation(evaluationId: string): Observable<Note[]> {
    return this.http.get<NoteDTO[]>(`${this.baseUrl}/evaluaciones/${evaluationId}/notas`)
      .pipe(map(dtos => dtos.map(toNoteModel)));
  }

  saveBulk(evaluationId: string, items: NoteBulkItem[]): Observable<Note[]> {
    const payload: NoteBulkPayload = { evaluationId, items };
    return this.http.post<NoteDTO[]>(
      `${this.baseUrl}/evaluaciones/${evaluationId}/notas/bulk`,
      {
        evaluacionId: evaluationId,
        items: payload.items.map(i => ({
          criterioId: i.criterionId,
          puntaje: i.score
        }))
      }
    ).pipe(map(dtos => dtos.map(toNoteModel)));
  }

  getAverage(evaluationId: string): Observable<number> {
    return this.http.get<number>(
      `${this.baseUrl}/evaluaciones/${evaluationId}/notas/promedio`
    );
  }
}