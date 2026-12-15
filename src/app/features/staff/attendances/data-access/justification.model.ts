import { JustificationStatus, JustificationType } from './attendance.model';
export type { JustificationStatus, JustificationType };

export interface Justification {
  id: string;
  attendanceId: string;
  attendanceDate?: string;
  practitionerName?: string;
  type: JustificationType;
  description: string;
  fileUrl?: string;
  status: JustificationStatus;
  approvedByName?: string;
  approvalDate?: string;
  rejectionReason?: string;
  createdAt?: string;
}

export interface JustificationPayload {
  attendanceId: string;
  type: JustificationType;
  description: string;
  fileUrl?: string | null;
}

export interface JustificationDTO {
  id: string;
  asistenciaId: string;
  asistenciaFecha?: string;
  practicanteNombre?: string;
  tipo: string;
  descripcion: string;
  archivoUrl?: string;
  estado: string;
  aprobadoPorNombre?: string;
  fechaAprobacion?: string;
  motivoRechazo?: string;
  createdAt?: string;
}

export const JUSTIFICATION_TYPES: { value: JustificationType; label: string }[] = [
  { value: 'ENFERMEDAD',          label: 'Enfermedad' },
  { value: 'PERMISO_PERSONAL',    label: 'Permiso personal' },
  { value: 'TRAMITE_DOCUMENTAL',  label: 'Trámite documental' },
  { value: 'EMERGENCIA_FAMILIAR', label: 'Emergencia familiar' },
  { value: 'ACCIDENTE',           label: 'Accidente' },
  { value: 'OTRO',                label: 'Otro' }
];