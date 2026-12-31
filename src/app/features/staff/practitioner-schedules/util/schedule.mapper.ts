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
    validUntil: dto.vigenteHasta && dto.vigenteHasta.trim() !== ''
      ? dto.vigenteHasta
      : undefined,
    active: dto.activo
  };
}

export function toScheduleDTO(payload: SchedulePayload): Omit<ScheduleDTO, 'id' | 'practicanteNombre'> {
  const cleanUntil = payload.validUntil && payload.validUntil.trim() !== ''
    ? payload.validUntil.trim()
    : null;

  return {
    practicanteId: payload.practitionerId,
    diaSemana: payload.dayOfWeek,
    horaInicio: payload.startTime,
    horaFin: payload.endTime,
    vigenteDesde: payload.validFrom,
    vigenteHasta: cleanUntil,   
    activo: payload.active ?? true
  };
}