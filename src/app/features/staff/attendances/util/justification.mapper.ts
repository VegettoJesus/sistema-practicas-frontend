import { Justification, JustificationDTO } from '../data-access/justification.model';

export function toJustificationModel(dto: JustificationDTO, baseUrl: string): Justification {
  return {
    id: dto.id,
    attendanceId: dto.asistenciaId,
    attendanceDate: dto.asistenciaFecha,
    practitionerName: dto.practicanteNombre,
    type: dto.tipo as any,
    description: dto.descripcion,
    fileUrl: toFullUrl(dto.archivoUrl, baseUrl),
    status: dto.estado as any,
    approvedByName: dto.aprobadoPorNombre,
    approvalDate: dto.fechaAprobacion,
    rejectionReason: dto.motivoRechazo,
    createdAt: dto.createdAt
  };
}

export function toFullUrl(path: string | undefined, baseUrl: string): string | undefined {
  if (!path) return undefined;
  if (path.startsWith('http')) return path;
  return `${baseUrl}${path}`;
}