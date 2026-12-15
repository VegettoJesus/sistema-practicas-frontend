import {
  DocumentType, DocumentTypeDTO, DocumentTypePayload
} from '../data-access/document-type.model';

export function toDocumentTypeModel(dto: DocumentTypeDTO): DocumentType {
  return {
    id: dto.id,
    name: dto.nombre,
    description: dto.descripcion,
    requiresApproval: dto.requiereAprobacion ?? false,
    mandatory: dto.obligatorio ?? false,
    active: dto.activo,
    createdAt: dto.createdAt
  };
}

export function toDocumentTypeDTO(model: DocumentTypePayload): any {
  return {
    nombre: model.name,
    descripcion: model.description ?? null,
    requiereAprobacion: model.requiresApproval,
    obligatorio: model.mandatory,
    activo: model.active
  };
}