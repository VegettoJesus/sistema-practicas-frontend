export type ApprovalStatus = 'PENDIENTE' | 'APROBADO' | 'RECHAZADO';

export interface PractitionerDocument {
  id: string;
  practitionerId: string;
  practitionerName?: string;
  documentTypeId: string;
  documentTypeName?: string;
  name: string;
  fileUrl: string;
  uploadedByName?: string;
  uploadedAt?: string;
  active: boolean;
  approvalStatus?: ApprovalStatus;
  requiresApproval?: boolean;
  approvedByName?: string;
  approvalDate?: string;
  approvalComment?: string;
}

export type PractitionerDocumentPayload = {
  practitionerId: string;
  documentTypeId: string;
  name: string;
  fileUrl: string;
  active?: boolean;
};

export interface PractitionerDocumentDTO {
  id: string;
  practicanteId: string;
  practicanteNombre?: string;
  tipoDocumentoId: string;
  tipoDocumentoNombre?: string;
  nombre: string;
  archivoUrl: string;
  subidoPorNombre?: string;
  fechaSubida?: string;
  activo: boolean;
  estadoAprobacion?: string;
  requiereAprobacion?: boolean;
  aprobadoPorNombre?: string;
  fechaAprobacion?: string;
  comentarioAprobacion?: string;
}