export type PeriodType = 'MENSUAL' | 'BIMESTRAL' | 'TRIMESTRAL' | 'SEMESTRAL' | 'ANUAL';

export interface Period {
  id: string;
  name: string;
  type: PeriodType;
  startDate: string;
  endDate: string;
  active: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export type PeriodPayload = Omit<Period, 'id' | 'createdAt' | 'updatedAt'>;

export interface PeriodDTO {
  id: string;
  nombre: string;
  tipo: string;
  fechaInicio: string;
  fechaFin: string;
  activo: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export const PERIOD_TYPES: { value: PeriodType; label: string }[] = [
  { value: 'MENSUAL',     label: 'Mensual'     },
  { value: 'BIMESTRAL',   label: 'Bimestral'   },
  { value: 'TRIMESTRAL',  label: 'Trimestral'  },
  { value: 'SEMESTRAL',   label: 'Semestral'   },
  { value: 'ANUAL',       label: 'Anual'       }
];