import { Career, CareerDTO, CareerPayload } from '../data-access/career.model';

export function toCareerModel(dto: CareerDTO): Career {
  return {
    id: dto.id,
    name: dto.nombre,
    active: dto.activo,
    createdAt: dto.createdAt
  };
}

export function toCareerDTO(model: CareerPayload): any {
  return {
    nombre: model.name,
    activo: model.active
  };
}