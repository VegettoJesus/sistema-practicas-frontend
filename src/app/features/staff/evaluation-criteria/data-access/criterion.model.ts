export type AutoFillSource = 'OBJECTIVES' | 'ATTENDANCE';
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
  autoFillSource?: AutoFillSource | null;
}

export type CriterionPayload = {
  name: string;
  description?: string;
  weight: number | null;
  areaId: string | null;
  parentId?: string | null;
  active?: boolean;
  autoFillSource?: AutoFillSource | null;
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
  autoFillSource?: string | null;
}