export interface TipoDocumentoDTO {
  id: string;
  nombre: string;
  descripcion?: string | null;
  requiereAprobacion?: boolean;
  obligatorio?: boolean;
  activo?: boolean;
  createdAt?: string;
}

export interface DocumentoPracticanteDTO {
  id: string;
  practicanteId: string;
  practicanteNombre?: string;

  tipoDocumentoId: string;
  tipoDocumentoNombre?: string;

  nombre: string;
  archivoUrl?: string;

  subidoPorNombre?: string;
  fechaSubida?: string;

  requiereAprobacion?: boolean;
  estadoAprobacion?: 'PENDIENTE' | 'APROBADO' | 'RECHAZADO' | string | null;

  aprobadoPorNombre?: string;
  fechaAprobacion?: string | null;
  comentarioAprobacion?: string | null;

  activo?: boolean;
}