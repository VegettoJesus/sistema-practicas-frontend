export interface Schedule {
  id: string;
  practitionerId: string;
  practitionerName?: string;
  dayOfWeek: number;
  startTime: string;
  endTime: string;
  validFrom: string;
  validUntil?: string;
  active: boolean;
}

export interface SchedulePayload {
  practitionerId: string;
  dayOfWeek: number;
  startTime: string;
  endTime: string;
  validFrom: string;
  validUntil?: string | null;
  active?: boolean;
}

export interface ScheduleDTO {
  id: string;
  practicanteId: string;
  practicanteNombre?: string;
  diaSemana: number;
  horaInicio: string;
  horaFin: string;
  vigenteDesde: string;
  vigenteHasta?: string;
  activo: boolean;
}

export type ExceptionType =
  | 'LIBRE'
  | 'PERMISO'
  | 'VACACIONES'
  | 'CAMBIO_HORARIO'
  | 'HORARIO_ESPECIAL';

export interface ScheduleException {
  id: string;
  practitionerId: string;
  practitionerName?: string;
  date: string;
  startTime?: string;
  endTime?: string;
  type: ExceptionType;
  reason?: string;
  registeredByName?: string;
  active: boolean;
}

export interface ScheduleExceptionPayload {
  practitionerId: string;
  date: string;
  startTime?: string | null;
  endTime?: string | null;
  type: ExceptionType;
  reason?: string;
  active?: boolean;
}

export interface ScheduleExceptionDTO {
  id: string;
  practicanteId: string;
  practicanteNombre?: string;
  fecha: string;
  horaInicio?: string;
  horaFin?: string;
  tipo: string;
  motivo?: string;
  registradoPorNombre?: string;
  activo: boolean;
}

export const DAYS_OF_WEEK = [
  { value: 1, label: 'Lunes' },
  { value: 2, label: 'Martes' },
  { value: 3, label: 'Miércoles' },
  { value: 4, label: 'Jueves' },
  { value: 5, label: 'Viernes' },
  { value: 6, label: 'Sábado' },
  { value: 7, label: 'Domingo' }
] as const;

export const EXCEPTION_TYPES: { value: ExceptionType; label: string; color: string }[] = [
  { value: 'LIBRE',            label: 'Día libre',         color: 'emerald' },
  { value: 'PERMISO',          label: 'Permiso',           color: 'blue'    },
  { value: 'VACACIONES',       label: 'Vacaciones',        color: 'purple'  },
  { value: 'CAMBIO_HORARIO',   label: 'Cambio de horario', color: 'amber'   },
  { value: 'HORARIO_ESPECIAL', label: 'Horario especial',  color: 'indigo'  }
];