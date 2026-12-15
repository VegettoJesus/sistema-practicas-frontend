import { Gender, User, UserDTO, UserPayload } from '../data-access/user.model';

export function toUserModel(dto: UserDTO): User {
  return {
    id: dto.id,
    firstName: dto.nombre,
    lastName: dto.apellido,
    email: dto.email,
    documentNumber: dto.numeroDocumento,
    phone: dto.telefono,
    gender: dto.genero as Gender | undefined,
    active: dto.activo,
    roles: dto.roles ?? [],
    areaId: dto.areaId,
    areaName: dto.areaNombre
  };
}

export function toUserDTO(model: UserPayload): any {
  const dto: any = {
    nombre: model.firstName,
    apellido: model.lastName,
    email: model.email,
    numeroDocumento: model.documentNumber ?? null,
    telefono: model.phone ?? null,
    genero: model.gender ?? null,
    activo: model.active,
    roles: model.roles,
    areaId: model.areaId ?? null
  };
  if (model.password && model.password.trim().length > 0) {
    dto.password = model.password;
  }
  return dto;
}