export type EstadoJustificacion = 'PENDIENTE' | 'APROBADA' | 'RECHAZADA';

export interface JustificacionDTO {
  id: string;
  asistenciaId: string;
  asistenciaFecha?: string | null;
  practicanteNombre?: string;
  tipo: string;
  descripcion: string;
  archivoUrl?: string | null;
  estado: EstadoJustificacion | string;
  aprobadoPorId?: string | null;
  aprobadoPorNombre?: string | null;
  fechaAprobacion?: string | null;
  motivoRechazo?: string | null;
  activo?: boolean;
  createdAt?: string;
  updatedAt?: string;
}