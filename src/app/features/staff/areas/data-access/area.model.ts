export interface Area {
  id: string;
  name: string;
  description?: string;
  managerId?: string;
  managerName?: string;
  active: boolean;
  createdAt?: string;
}

export interface AreaDTO {
  id: string;
  nombre: string;
  descripcion?: string;
  encargadoId?: string;
  encargadoNombre?: string;
  activo: boolean;
  createdAt?: string;
}

export type AreaPayload = Omit<Area, 'id' | 'createdAt' | 'managerName'>;