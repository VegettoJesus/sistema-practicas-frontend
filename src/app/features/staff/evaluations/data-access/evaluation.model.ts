export type EvaluationStatus = 'BORRADOR' | 'COMPLETADA' | 'ANULADA';

export interface Evaluation {
  id: string;
  practitionerId: string;
  practitionerName?: string;
  evaluatorId?: string;
  evaluatorName?: string;
  periodId: string;
  periodName?: string;
  periodActive?: boolean;
  comment?: string;
  evaluationDate?: string;
  status: EvaluationStatus;
  active: boolean;
  notesCount?: number;
  average?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface EvaluationPayload {
  practitionerId: string;
  evaluatorId?: string | null;
  periodId: string;
  comment?: string;
}

export interface EvaluationDTO {
  id: string;
  practicanteId: string;
  practicanteNombre?: string;
  evaluadorId?: string;
  evaluadorNombre?: string;
  periodoId: string;
  periodoNombre?: string;
  periodoActivo?: boolean;
  comentario?: string;
  fechaEvaluacion?: string;
  estado: string;
  activo: boolean;
  cantidadNotas?: number;
  promedio?: number;
  createdAt?: string;
  updatedAt?: string;
}