export type HolidayType = 'NACIONAL' | 'RELIGIOSO' | 'CIVICO' | 'OTRO';

export interface Holiday {
  id: string;
  date?: string;
  month?: number;
  day?: number;
  name: string;
  type?: HolidayType;
  recurring: boolean;
  active: boolean;
  startTime?: string;
  endTime?: string;
  createdAt?: string;
}

export type HolidayPayload = {
  date?: string | null;
  month?: number | null;
  day?: number | null;
  name: string;
  type?: HolidayType | null;
  recurring: boolean;
  active?: boolean;
  startTime?: string | null;
  endTime?: string | null;
};

export interface HolidayDTO {
  id: string;
  fecha?: string;
  mes?: number;
  dia?: number;
  nombre: string;
  tipo?: string;
  recurrente: boolean;
  activo: boolean;
  horaInicio?: string;
  horaFin?: string;
  createdAt?: string;
}

export const HOLIDAY_TYPES: { value: HolidayType; label: string; color: string }[] = [
  { value: 'NACIONAL',  label: 'Nacional',  color: 'danger' },
  { value: 'RELIGIOSO', label: 'Religioso', color: 'purple' },
  { value: 'CIVICO',    label: 'Cívico',    color: 'blue'   },
  { value: 'OTRO',      label: 'Otro',      color: 'gray'   }
];