import {
  CalendarEntry, CalendarDTO, CalendarPayload, CalendarDayType
} from '../data-access/calendar.model';

export function toCalendarModel(dto: CalendarDTO): CalendarEntry {
  return {
    id: dto.id,
    date: dto.fecha,
    dayType: dto.tipoDia as CalendarDayType,
    name: dto.nombre,
    holidayId: dto.feriadoId,
    holidayName: dto.feriadoNombre,
    createdAt: dto.createdAt
  };
}

export function toCalendarDTO(model: CalendarPayload): any {
  return {
    fecha: model.date,
    tipoDia: model.dayType,
    nombre: model.name,
    feriadoId: model.holidayId ?? null
  };
}