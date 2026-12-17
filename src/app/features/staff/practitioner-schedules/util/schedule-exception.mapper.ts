import {
  ExceptionType, ScheduleException, ScheduleExceptionDTO, ScheduleExceptionPayload
} from '../data-access/schedule.model';

export function toScheduleExceptionModel(dto: ScheduleExceptionDTO): ScheduleException {
  return {
    id: dto.id,
    practitionerId: dto.practicanteId,
    practitionerName: dto.practicanteNombre,
    date: dto.fecha,
    startTime: dto.horaInicio ?? undefined,
    endTime: dto.horaFin ?? undefined,
    type: dto.tipo as ExceptionType,
    reason: dto.motivo ?? undefined,
    registeredByName: dto.registradoPorNombre,
    active: dto.activo
  };
}

export function toScheduleExceptionDTO(payload: ScheduleExceptionPayload): Omit<ScheduleExceptionDTO, 'id' | 'practicanteNombre' | 'registradoPorNombre'> {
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