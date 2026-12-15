import { PractitionerPeriod, PractitionerPeriodDTO } from '../data-access/practitioner-period.model';

export function toPractitionerPeriodModel(dto: PractitionerPeriodDTO): PractitionerPeriod {
  return {
    id: dto.id,
    practitionerId: dto.practicanteId,
    practitionerName: dto.practicanteNombre,
    periodId: dto.periodoId,
    periodName: dto.periodoNombre,
    createdAt: dto.createdAt
  };
}