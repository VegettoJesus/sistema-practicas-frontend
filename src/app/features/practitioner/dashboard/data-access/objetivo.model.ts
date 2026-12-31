export type EstadoObjetivo =
  | 'INICIADO'
  | 'EN_PROCESO'
  | 'EN_REVISION'
  | 'COMPLETADO'
  | 'CANCELADO';

export interface ObjetivoDTO {
  id: string;
  titulo: string;
  descripcion?: string | null;

  practicanteId: string;
  practicanteNombre?: string;

  supervisorId?: string | null;
  supervisorNombre?: string | null;

  estado: EstadoObjetivo | string;
  calificacion?: number | null;

  fechaInicio?: string | null;
  fechaLimite?: string | null;
  fechaCompletado?: string | null;

  porcentajeAvance?: number;
  totalChecklist?: number;
  checklistCompletados?: number;

  activo?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export type RecordatorioSeverity = 'danger' | 'warning' | 'info' | 'success';
export type RecordatorioTipo =
  | 'vencido'
  | 'por_vencer'
  | 'en_revision'
  | 'sin_avance'
  | 'nuevo'
  | 'falta_sin_justificar'
  | 'justificacion_rechazada'
  | 'excepcion_proxima'
  | 'feriado_proximo'
  | 'documento_rechazado'    
  | 'documento_faltante';

export interface RecordatorioItem {
  id: string;
  tipo: RecordatorioTipo;
  severity: RecordatorioSeverity;
  icon: string;
  titulo: string;
  detalle: string;
  objetivoId?: string;   
  fecha?: string;
  route?: string;       
}