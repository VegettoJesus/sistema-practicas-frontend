export type CalendarDayType = 'LABORABLE' | 'FERIADO' | 'NO_LABORABLE' | 'EVENTO_ESPECIAL';

export interface CalendarEntry {
  id: string;
  date: string;
  dayType: CalendarDayType;
  name: string;
  holidayId?: string | null;
  holidayName?: string;
  createdAt?: string;
}

export type CalendarPayload = {
  date: string;
  dayType: CalendarDayType;
  name: string;
  holidayId?: string | null;
};

export interface CalendarDTO {
  id: string;
  fecha: string;
  tipoDia: string;
  nombre: string;
  feriadoId?: string | null;
  feriadoNombre?: string;
  createdAt?: string;
}

export const CALENDAR_DAY_TYPES: { value: CalendarDayType; label: string; color: string }[] = [
  { value: 'LABORABLE',        label: 'Laborable',        color: 'success' },
  { value: 'FERIADO',          label: 'Feriado',          color: 'danger'  },
  { value: 'NO_LABORABLE',     label: 'No laborable',     color: 'gray'    },
  { value: 'EVENTO_ESPECIAL',  label: 'Evento especial',  color: 'blue'    }
];

export const CALENDAR_MONTHS: { value: number; label: string }[] = [
  { value: 1,  label: 'Enero' },      { value: 2,  label: 'Febrero' },
  { value: 3,  label: 'Marzo' },      { value: 4,  label: 'Abril' },
  { value: 5,  label: 'Mayo' },       { value: 6,  label: 'Junio' },
  { value: 7,  label: 'Julio' },      { value: 8,  label: 'Agosto' },
  { value: 9,  label: 'Septiembre' }, { value: 10, label: 'Octubre' },
  { value: 11, label: 'Noviembre' },  { value: 12, label: 'Diciembre' }
];