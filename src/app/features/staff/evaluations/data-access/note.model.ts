export interface Note {
  id: string;
  evaluationId: string;
  criterionId: string;
  criterionName?: string;
  criterionWeight?: number;
  score: number;
  appliedWeight?: number;
  createdAt?: string;
}

export interface NoteBulkItem {
  criterionId: string;
  score: number;
}

export interface NoteBulkPayload {
  evaluationId: string;
  items: NoteBulkItem[];
}

export interface NoteDTO {
  id: string;
  evaluacionId: string;
  criterioId: string;
  criterioNombre?: string;
  criterioPeso?: number;
  puntaje: number;
  pesoAplicado?: number;
  createdAt?: string;
}