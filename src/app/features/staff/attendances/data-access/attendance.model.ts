export type AttendanceStatus = 'PRESENTE' | 'TARDE' | 'FALTA' | 'JUSTIFICADO';
export type JustificationStatus = 'PENDIENTE' | 'APROBADA' | 'RECHAZADA';
export type JustificationType =
  | 'ENFERMEDAD' | 'PERMISO_PERSONAL' | 'TRAMITE_DOCUMENTAL'
  | 'EMERGENCIA_FAMILIAR' | 'ACCIDENTE' | 'OTRO';

export interface Attendance {
  id: string;
  practitionerId: string;
  practitionerName?: string;
  date: string;
  entryTime?: string;
  exitTime?: string;
  workedMinutes?: number;
  status?: AttendanceStatus;
  observation?: string;
  registeredByName?: string;
}

export interface AttendancePayload {
  practitionerId: string;
  date: string;
  entryTime?: string | null;
  exitTime?: string | null;
  status?: AttendanceStatus;
  observation?: string;
}

export interface AttendanceDTO {
  id: string;
  practicanteId: string;
  practicanteNombre?: string;
  fecha: string;
  horaEntrada?: string;
  horaSalida?: string;
  minutosTrabajados?: number;
  estado?: string;
  observacion?: string;
  registradoPorNombre?: string;
}

export const ATTENDANCE_STATUSES: { value: AttendanceStatus; label: string; color: string }[] = [
  { value: 'PRESENTE',    label: 'Presente',    color: 'success' },
  { value: 'TARDE',       label: 'Tarde',       color: 'warning' },
  { value: 'FALTA',       label: 'Falta',       color: 'danger'  },
  { value: 'JUSTIFICADO', label: 'Justificado', color: 'info'    }
];