export type ExceptionType =
  | 'LIBRE'
  | 'PERMISO'
  | 'VACACIONES'
  | 'CAMBIO_HORARIO'
  | 'HORARIO_ESPECIAL';

export interface HorarioExcepcionDTO {
  id: string;
  practicanteId: string;
  practicanteNombre?: string;
  fecha: string;                    // "YYYY-MM-DD"
  horaInicio?: string | null;       // "HH:mm:ss"
  horaFin?: string | null;          // "HH:mm:ss"
  tipo: ExceptionType | string;
  motivo?: string | null;
  registradoPorId?: string;
  registradoPorNombre?: string;
  activo: boolean;
  createdAt?: string;
  updatedAt?: string;
}