import { Holiday, HolidayDTO, HolidayPayload, HolidayType } from '../data-access/holiday.model';

export function toHolidayModel(dto: HolidayDTO): Holiday {
  return {
    id: dto.id,
    date: dto.fecha,
    month: dto.mes,
    day: dto.dia,
    name: dto.nombre,
    type: dto.tipo as HolidayType | undefined,
    recurring: dto.recurrente ?? false,
    active: dto.activo,
    startTime: dto.horaInicio,
    endTime: dto.horaFin,
    createdAt: dto.createdAt
  };
}

export function toHolidayDTO(model: HolidayPayload): any {
  return {
    fecha: model.recurring ? null : model.date,
    mes: model.recurring ? model.month : null,
    dia: model.recurring ? model.day : null,
    nombre: model.name,
    tipo: model.type ?? null,
    recurrente: model.recurring,
    activo: model.active ?? true,
    horaInicio: model.startTime ?? null,
    horaFin: model.endTime ?? null
  };
}