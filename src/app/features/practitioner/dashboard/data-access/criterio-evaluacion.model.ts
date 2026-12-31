export interface CriterioEvaluacionDTO {
  id: string;
  nombre: string;
  descripcion?: string | null;
  peso?: number | null;
  areaId?: string | null;
  areaNombre?: string | null;
  parentId?: string | null;
  parentNombre?: string | null;
  activo: boolean;
}