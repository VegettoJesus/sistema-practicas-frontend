export interface PractitionerRaw {
  id: string;
  nombreCompleto?: string;
  estado?: string;
  carreraNombre?: string;
  fechaInicio?: string;
  fechaFin?: string;
}

export interface AttendanceRaw {
  id: string;
  practicanteId: string;
  practicanteNombre?: string;
  fecha: string;
  horaEntrada?: string;
  horaSalida?: string;
  minutosTrabajados?: number;
  estado: string;
  observacion?: string;
}

export interface EvaluationRaw {
  id: string;
  practicanteId: string;
  practicanteNombre?: string;
  periodoNombre?: string;
  estado: string;
  fechaEvaluacion?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface JustificationRaw {
  id: string;
  asistenciaId?: string;
  tipo: string;
  estado: string;
  practicanteNombre?: string;
  createdAt?: string;
}

export interface HolidayRaw {
  id: string;
  fecha?: string | null;
  mes?: number;
  dia?: number;
  nombre: string;
  tipo?: string;
  recurrente?: boolean;
  activo?: boolean;
}

export interface PeriodRaw {
  id: string;
  nombre: string;
  activo?: boolean;
  fechaInicio?: string;
  fechaFin?: string;
}

export interface ScheduleRaw {
  id: string;
  practicanteId: string;
  diaSemana: number;
  horaInicio: string;
  horaFin: string;
  vigenteDesde?: string;
  vigenteHasta?: string | null;
  activo?: boolean;
}

export interface ScheduleExceptionRaw {
  id?: string;
  practicanteId: string;
  fecha: string;
  horaInicio?: string | null;
  horaFin?: string | null;
  tipo: string;
  activo?: boolean;
}