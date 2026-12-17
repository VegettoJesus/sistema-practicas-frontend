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

export interface ScheduleDTO {
  id: string;
  practicanteId: string;
  practicanteNombre?: string;
  diaSemana: number;
  horaInicio: string;
  horaFin: string;
  vigenteDesde: string;
  vigenteHasta?: string | null;
  activo: boolean;
}

export type SchedulePayload = Omit<
  Schedule,
  'id' | 'practitionerName' | 'validUntil' | 'active'
> & {
  validUntil?: string | null;
  active?: boolean;
};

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

export interface ScheduleExceptionDTO {
  id: string;
  practicanteId: string;
  practicanteNombre?: string;
  fecha: string;
  horaInicio?: string | null;
  horaFin?: string | null;
  tipo: string;
  motivo?: string | null;
  registradoPorNombre?: string;
  activo: boolean;
}

export type ScheduleExceptionPayload = Omit<
  ScheduleException,
  'id' | 'practitionerName' | 'registeredByName' | 'startTime' | 'endTime' | 'reason' | 'active'
> & {
  startTime?: string | null;
  endTime?: string | null;
  reason?: string | null;
  active?: boolean;
};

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