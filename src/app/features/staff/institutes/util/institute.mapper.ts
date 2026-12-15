import { Institute, InstituteDTO, InstitutePayload } from '../data-access/institute.model';

export function toInstituteModel(dto: InstituteDTO): Institute {
  return {
    id: dto.id,
    name: dto.nombre,
    acronyms: dto.siglas,
    management: dto.gestion,
    active: dto.activo,
    createdAt: dto.createdAt
  };
}

export function toInstituteDTO(model: InstitutePayload): any {
  return {
    nombre: model.name,
    siglas: model.acronyms,
    gestion: model.management,
    activo: model.active
  };
}