export interface Criterion {
  id: string;
  name: string;
  description?: string;
  weight: number | null;
  areaId: string | null;
  areaName?: string;
  parentId?: string;
  parentName?: string;
  active: boolean;
  createdAt?: string;
}

export type CriterionPayload = {
  name: string;
  description?: string;
  weight: number | null;
  areaId: string | null;
  parentId?: string | null;
  active?: boolean;
};

export interface CriterionDTO {
  id: string;
  nombre: string;
  descripcion?: string;
  peso: number | null;
  areaId: string | null;
  areaNombre?: string;
  parentId?: string;
  parentNombre?: string;
  activo: boolean;
  createdAt?: string;
}