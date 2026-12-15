export type PracticeType = 'PRE_PROFESIONAL' | 'PROFESIONAL';
export type PractitionerStatus = 'ACTIVO' | 'INACTIVO' | 'RETIRADO';
export type EvaluationFrequency = 'MENSUAL' | 'BIMESTRAL' | 'TRIMESTRAL' | 'SEMESTRAL' | 'ANUAL';

export interface Practitioner {
  id: string;
  usuarioId: string;
  nombreCompleto?: string;
  codigoAlumno?: string;
  tipoPractica?: PracticeType;
  supervisorId?: string;
  supervisorNombre?: string;
  universidadId?: string;
  universidadNombre?: string;
  institutoId?: string;
  institutoNombre?: string;
  carreraId?: string;
  carreraNombre?: string;
  codigoUniversitario?: string;
  ciclo?: string;
  fechaInicio?: string;
  fechaFin?: string;
  estado?: string;
  periodicidadEvaluacion?: string;
  contactoEmergenciaNombre?: string;
  contactoEmergenciaTelefono?: string;
  contactoEmergenciaParentesco?: string;
}

export type PractitionerPayload = Omit<
  Practitioner,
  | 'id'
  | 'nombreCompleto'
  | 'supervisorNombre'
  | 'universidadNombre'
  | 'institutoNombre'
  | 'carreraNombre'
>;