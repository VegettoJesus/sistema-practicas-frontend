export interface EvaluacionDTO {
  id: string;
  practicanteId: string;
  practicanteNombre?: string;
  evaluadorId?: string;
  evaluadorNombre?: string;
  periodoId: string;
  periodoNombre?: string;
  periodoActivo?: boolean;
  comentario?: string | null;
  fechaEvaluacion?: string | null;
  estado: 'BORRADOR' | 'COMPLETADA' | 'ANULADA' | string;
  activo?: boolean;
  cantidadNotas?: number;
  promedio?: number | null;
  createdAt?: string;
  updatedAt?: string;
}