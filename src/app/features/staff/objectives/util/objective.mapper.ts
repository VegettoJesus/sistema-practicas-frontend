import {
  Objective, ObjectiveDTO, ObjectivePayload,
  ChecklistItem, ChecklistItemDTO,
  ObjectiveFile, ObjectiveFileDTO,
  ObjectiveComment, ObjectiveCommentDTO,
  ObjectiveStatus
} from '../data-access/objective.model';

export function toObjectiveModel(dto: ObjectiveDTO): Objective {
  return {
    id: dto.id,
    title: dto.titulo,
    description: dto.descripcion,
    practitionerId: dto.practicanteId,
    practitionerName: dto.practicanteNombre,
    supervisorId: dto.supervisorId,
    supervisorName: dto.supervisorNombre,
    status: (dto.estado as ObjectiveStatus) ?? 'INICIADO',
    grade: dto.calificacion,
    startDate: dto.fechaInicio,
    dueDate: dto.fechaLimite,
    completedAt: dto.fechaCompletado,
    progressPercent: dto.porcentajeAvance ?? 0,
    totalChecklist: dto.totalChecklist ?? 0,
    completedChecklist: dto.checklistCompletados ?? 0,
    active: dto.activo,
    createdAt: dto.createdAt,
    updatedAt: dto.updatedAt,
    checklist: dto.checklist?.map(toChecklistModel),
    files: dto.archivos?.map(toFileModel),
    comments: dto.comentarios?.map(toCommentModel)
  };
}

export function toChecklistModel(dto: ChecklistItemDTO): ChecklistItem {
  return {
    id: dto.id,
    description: dto.descripcion,
    completed: dto.completado,
    order: dto.orden,
    completedAt: dto.completadoAt
  };
}

export function toFileModel(dto: ObjectiveFileDTO): ObjectiveFile {
  return {
    id: dto.id,
    name: dto.nombre,
    url: dto.archivoUrl,
    type: dto.tipo,
    uploadedByName: dto.subidoPorNombre,
    createdAt: dto.createdAt
  };
}

export function toCommentModel(dto: ObjectiveCommentDTO): ObjectiveComment {
  return {
    id: dto.id,
    content: dto.contenido,
    authorId: dto.autorId,
    authorName: dto.autorNombre,
    authorRole: dto.autorRol,
    createdAt: dto.createdAt
  };
}

export function toObjectiveDTO(payload: ObjectivePayload) {
  return {
    titulo: payload.title,
    descripcion: payload.description ?? null,
    practicanteId: payload.practitionerId,
    supervisorId: payload.supervisorId ?? null,
    fechaInicio: payload.startDate ?? null,
    fechaLimite: payload.dueDate ?? null,
    checklist: payload.checklist?.map(c => ({ descripcion: c.description })) ?? []
  };
}