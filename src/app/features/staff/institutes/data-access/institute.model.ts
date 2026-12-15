export interface Institute {
  id: string;
  name: string;
  acronyms?: string;
  management?: string;
  active: boolean;
  createdAt?: string;
}

export type InstitutePayload = Omit<Institute, 'id' | 'createdAt'>;

export interface InstituteDTO {
  id: string;
  nombre: string;
  siglas?: string;
  gestion?: string;
  activo: boolean;
  createdAt?: string;
}