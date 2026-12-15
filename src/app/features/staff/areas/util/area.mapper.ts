import { Area, AreaDTO, AreaPayload } from '../data-access/area.model';

export function toAreaModel(dto: AreaDTO): Area {
  return {
    id: dto.id,
    name: dto.nombre,
    description: dto.descripcion,
    managerId: dto.encargadoId,
    managerName: dto.encargadoNombre,
    active: dto.activo,
    createdAt: dto.createdAt
  };
}

export function toAreaDTO(model: AreaPayload) {
  return {
    nombre: model.name,
    descripcion: model.description ?? null,
    encargadoId: model.managerId ?? null,
    activo: model.active
  };
}