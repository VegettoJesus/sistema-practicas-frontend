import { Schedule, ScheduleDTO, SchedulePayload } from '../data-access/schedule.model';

export function toScheduleModel(dto: ScheduleDTO): Schedule {
  return {
    id: dto.id,
    practitionerId: dto.practicanteId,
    practitionerName: dto.practicanteNombre,
    dayOfWeek: dto.diaSemana,
    startTime: dto.horaInicio,
    endTime: dto.horaFin,
    validFrom: dto.vigenteDesde,
    validUntil: dto.vigenteHasta,
    active: dto.activo
  };
}

export function toScheduleDTO(payload: SchedulePayload): any {
  return {
    practicanteId: payload.practitionerId,
    diaSemana: payload.dayOfWeek,
    horaInicio: payload.startTime,
    horaFin: payload.endTime,
    vigenteDesde: payload.validFrom,
    vigenteHasta: payload.validUntil ?? null,
    activo: payload.active ?? true
  };
}