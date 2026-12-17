import {
  ApprovalStatus,
  PractitionerDocument, PractitionerDocumentDTO, PractitionerDocumentPayload
} from '../data-access/practitioner-document.model';

import { environment } from '@env';

const BASE_URL = environment.fileBaseUrl;

export function toDocumentModel(dto: PractitionerDocumentDTO): PractitionerDocument {
  return {
    id: dto.id,
    practitionerId: dto.practicanteId,
    practitionerName: dto.practicanteNombre,
    documentTypeId: dto.tipoDocumentoId,
    documentTypeName: dto.tipoDocumentoNombre,
    name: dto.nombre,
    fileUrl: toFullUrl(dto.archivoUrl),
    uploadedByName: dto.subidoPorNombre,
    uploadedAt: dto.fechaSubida,
    active: dto.activo,
    approvalStatus: dto.estadoAprobacion as ApprovalStatus | undefined,
    requiresApproval: dto.requiereAprobacion ?? false,
    approvedByName: dto.aprobadoPorNombre,
    approvalDate: dto.fechaAprobacion,
    approvalComment: dto.comentarioAprobacion
  };
}

export function toDocumentDTO(model: PractitionerDocumentPayload): any {
  return {
    practicanteId: model.practitionerId,
    tipoDocumentoId: model.documentTypeId,
    nombre: model.name,
    archivoUrl: toRelativeUrl(model.fileUrl),
    activo: model.active ?? true
  };
}

function toFullUrl(path?: string): string {
  if (!path) return '';
  if (path.startsWith('http')) return path;
  return `${BASE_URL}${path}`;
}

function toRelativeUrl(url?: string | null): string {
  if (!url) return '';
  if (url.startsWith(BASE_URL)) return url.substring(BASE_URL.length);
  return url;
}