import { AutoFillSource, Criterion, CriterionDTO, CriterionPayload } from '../data-access/criterion.model';

export function toCriterionModel(dto: CriterionDTO): Criterion {
  return {
    id: dto.id,
    name: dto.nombre,
    description: dto.descripcion,
    weight: dto.peso,
    areaId: dto.areaId,
    areaName: dto.areaNombre,
    parentId: dto.parentId,
    parentName: dto.parentNombre,
    active: dto.activo,
    createdAt: dto.createdAt,
    autoFillSource: (dto.autoFillSource as AutoFillSource) ?? null
  };
}

export function toCriterionDTO(model: CriterionPayload): any {
  return {
    nombre: model.name,
    descripcion: model.description ?? null,
    peso: model.weight ?? null,
    areaId: model.areaId,
    parentId: model.parentId ?? null,
    activo: model.active ?? true,
    autoFillSource: model.autoFillSource ?? null
  };
}