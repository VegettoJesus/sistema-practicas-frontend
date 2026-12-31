export interface FeriadoDTO {
  id: string;
  fecha?: string | null;      // "YYYY-MM-DD" si no es recurrente
  mes?: number | null;        // 1..12 si es recurrente
  dia?: number | null;        // 1..31 si es recurrente
  nombre: string;
  tipo?: string | null;
  recurrente: boolean;
  activo: boolean;
  horaInicio?: string | null;
  horaFin?: string | null;
  createdAt?: string;
}