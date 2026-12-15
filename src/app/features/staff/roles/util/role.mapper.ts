import { Role, RoleDTO, RolePayload } from '../data-access/role.model';

export function toRoleModel(dto: RoleDTO): Role {
  return {
    id: dto.id,
    name: dto.nombre,
    description: dto.descripcion,
    protected: dto.protegido ?? false,
    createdAt: dto.createdAt
  };
}

export function toRoleDTO(model: RolePayload): any {
  return {
    nombre: model.name,
    descripcion: model.description
  };
}