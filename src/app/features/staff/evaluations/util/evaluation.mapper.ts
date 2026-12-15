import {
  Evaluation, EvaluationDTO, EvaluationPayload, EvaluationStatus
} from '../data-access/evaluation.model';

export function toEvaluationModel(dto: EvaluationDTO): Evaluation {
  return {
    id: dto.id,
    practitionerId: dto.practicanteId,
    practitionerName: dto.practicanteNombre,
    evaluatorId: dto.evaluadorId,
    evaluatorName: dto.evaluadorNombre,
    periodId: dto.periodoId,
    periodName: dto.periodoNombre,
    periodActive: dto.periodoActivo,
    comment: dto.comentario,
    evaluationDate: dto.fechaEvaluacion,
    status: dto.estado as EvaluationStatus,
    active: dto.activo,
    notesCount: dto.cantidadNotas,
    average: dto.promedio,
    createdAt: dto.createdAt,
    updatedAt: dto.updatedAt
  };
}

export function toEvaluationDTO(model: EvaluationPayload): any {
  return {
    practicanteId: model.practitionerId,
    evaluadorId: model.evaluatorId ?? null,
    periodoId: model.periodId,
    comentario: model.comment ?? null
  };
}