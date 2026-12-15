export interface University {
  id: string;
  name: string;
  acronyms?: string;
  management?: string;
  active: boolean;
  createdAt?: string;
}

export type UniversityPayload = Omit<University, 'id' | 'createdAt'>;

export interface UniversityDTO {
  id: string;
  nombre: string;
  siglas?: string;
  gestion?: string;
  activo: boolean;
  createdAt?: string;
}