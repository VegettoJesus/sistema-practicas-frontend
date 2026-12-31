export interface NotaDTO {
  id: string;
  evaluacionId: string;
  criterioId: string;
  criterioNombre?: string;
  criterioPeso?: number | null;
  puntaje: number;
  pesoAplicado?: number | null;
  createdAt?: string;
  updatedAt?: string;
}