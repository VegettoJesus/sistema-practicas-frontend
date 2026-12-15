import { Attendance, AttendanceDTO, AttendancePayload } from '../data-access/attendance.model';

export function toAttendanceModel(dto: AttendanceDTO): Attendance {
  return {
    id: dto.id,
    practitionerId: dto.practicanteId,
    practitionerName: dto.practicanteNombre,
    date: dto.fecha,
    entryTime: dto.horaEntrada,
    exitTime: dto.horaSalida,
    workedMinutes: dto.minutosTrabajados,
    status: dto.estado as any,
    observation: dto.observacion,
    registeredByName: dto.registradoPorNombre
  };
}

export function toAttendanceDTO(model: AttendancePayload) {
  return {
    practicanteId: model.practitionerId,
    fecha: model.date,
    horaEntrada: model.entryTime ?? null,
    horaSalida: model.exitTime ?? null,
    estado: model.status ?? 'PRESENTE',
    observacion: model.observation ?? null
  };
}