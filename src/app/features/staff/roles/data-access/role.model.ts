export interface Role {
  id: string;
  name: string;
  description?: string;
  protected: boolean;
  createdAt?: string;
}

export interface RolePayload {
  name: string;
  description?: string;
}

export interface RoleDTO {
  id: string;
  nombre: string;
  descripcion?: string;
  protegido?: boolean;
  createdAt?: string;
}