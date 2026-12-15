import {
  ExceptionType, ScheduleException, ScheduleExceptionDTO, ScheduleExceptionPayload
} from '../data-access/schedule.model';

export function toScheduleExceptionModel(dto: ScheduleExceptionDTO): ScheduleException {
  return {
    id: dto.id,
    practitionerId: dto.practicanteId,
    practitionerName: dto.practicanteNombre,
    date: dto.fecha,
    startTime: dto.horaInicio,
    endTime: dto.horaFin,
    type: dto.tipo as ExceptionType,
    reason: dto.motivo,
    registeredByName: dto.registradoPorNombre,
    active: dto.activo
  };
}

export function toScheduleExceptionDTO(payload: ScheduleExceptionPayload): any {
  return {
    practicanteId: payload.practitionerId,
    fecha: payload.date,
    horaInicio: payload.startTime ?? null,
    horaFin: payload.endTime ?? null,
    tipo: payload.type,
    motivo: payload.reason ?? null,
    activo: payload.active ?? true
  };
}