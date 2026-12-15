export interface DocumentType {
  id: string;
  name: string;
  description?: string;
  requiresApproval: boolean;
  mandatory: boolean;
  active: boolean;
  createdAt?: string;
}

export type DocumentTypePayload = Omit<DocumentType, 'id' | 'createdAt'>;

export interface DocumentTypeDTO {
  id: string;
  nombre: string;
  descripcion?: string;
  requiereAprobacion: boolean;
  obligatorio: boolean;
  activo: boolean;
  createdAt?: string;
}