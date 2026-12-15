import { Note, NoteDTO } from '../data-access/note.model';

export function toNoteModel(dto: NoteDTO): Note {
  return {
    id: dto.id,
    evaluationId: dto.evaluacionId,
    criterionId: dto.criterioId,
    criterionName: dto.criterioNombre,
    criterionWeight: dto.criterioPeso,
    score: dto.puntaje,
    appliedWeight: dto.pesoAplicado,
    createdAt: dto.createdAt
  };
}