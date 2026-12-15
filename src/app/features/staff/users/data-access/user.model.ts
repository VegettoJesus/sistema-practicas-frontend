export type Gender = 'MASCULINO' | 'FEMENINO' | 'OTRO';

export interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  documentNumber?: string;
  phone?: string;
  gender?: Gender;
  active: boolean;
  roles: string[];
  areaId?: string;
  areaName?: string;
}

export interface UserPayload {
  firstName: string;
  lastName: string;
  email: string;
  documentNumber?: string;
  phone?: string;
  gender?: Gender | null;
  active: boolean;
  roles: string[];
  password?: string;
  areaId?: string | null;
}

export interface UserDTO {
  id: string;
  nombre: string;
  apellido: string;
  email: string;
  numeroDocumento?: string;
  telefono?: string;
  genero?: string;
  activo: boolean;
  roles: string[];
  password?: string;
  areaId?: string;
  areaNombre?: string;
}

export const GENDER_OPTIONS: { value: Gender; label: string }[] = [
  { value: 'MASCULINO', label: 'Masculino' },
  { value: 'FEMENINO',  label: 'Femenino'  },
  { value: 'OTRO',      label: 'Otro'      }
];