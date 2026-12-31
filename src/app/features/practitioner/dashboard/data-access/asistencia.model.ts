export interface AsistenciaDTO {
  id: string;
  fecha: string;
  horaEntrada: string | null;
  horaSalida: string | null;
  minutosTrabajados: number | null;
  estado: string;
}