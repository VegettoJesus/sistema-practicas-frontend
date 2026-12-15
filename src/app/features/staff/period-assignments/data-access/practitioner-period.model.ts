export interface PractitionerPeriod {
  id: string;
  practitionerId: string;
  practitionerName?: string;
  periodId: string;
  periodName?: string;
  createdAt?: string;
}

export interface PractitionerPeriodDTO {
  id: string;
  practicanteId: string;
  practicanteNombre?: string;
  periodoId: string;
  periodoNombre?: string;
  createdAt?: string;
}