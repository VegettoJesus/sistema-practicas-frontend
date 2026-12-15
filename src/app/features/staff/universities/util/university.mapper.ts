import { University, UniversityDTO, UniversityPayload } from '../data-access/university.model';

export function toUniversityModel(dto: UniversityDTO): University {
  return {
    id: dto.id,
    name: dto.nombre,
    acronyms: dto.siglas,
    management: dto.gestion,
    active: dto.activo,
    createdAt: dto.createdAt
  };
}

export function toUniversityDTO(model: UniversityPayload): any {
  return {
    nombre: model.name,
    siglas: model.acronyms,
    gestion: model.management,
    activo: model.active
  };
}