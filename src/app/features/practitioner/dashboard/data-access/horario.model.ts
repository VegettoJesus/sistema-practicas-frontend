export interface HorarioDTO {
  id: string;
  practicanteId: string;
  practicanteNombre: string;
  diaSemana: number;          // 1 = Lunes … 7 = Domingo
  horaInicio: string;         // "HH:mm:ss"
  horaFin: string;            // "HH:mm:ss"
  vigenteDesde: string;       // "YYYY-MM-DD"
  vigenteHasta: string | null;
  activo: boolean;
  createdAt?: string;
  updatedAt?: string;
}