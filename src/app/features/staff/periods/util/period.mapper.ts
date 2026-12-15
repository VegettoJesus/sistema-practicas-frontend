import { Period, PeriodDTO, PeriodPayload, PeriodType } from '../data-access/period.model';

export function toPeriodModel(dto: PeriodDTO): Period {
  return {
    id: dto.id,
    name: dto.nombre,
    type: dto.tipo as PeriodType,
    startDate: dto.fechaInicio,
    endDate: dto.fechaFin,
    active: dto.activo,
    createdAt: dto.createdAt,
    updatedAt: dto.updatedAt
  };
}

export function toPeriodDTO(model: PeriodPayload): any {
  return {
    nombre: model.name,
    tipo: model.type,
    fechaInicio: model.startDate,
    fechaFin: model.endDate,
    activo: model.active
  };
}