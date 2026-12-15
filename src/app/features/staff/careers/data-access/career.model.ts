export interface Career {
  id: string;
  name: string;
  active: boolean;
  createdAt?: string;
}

export type CareerPayload = Omit<Career, 'id' | 'createdAt'>;

export interface CareerDTO {
  id: string;
  nombre: string;
  activo: boolean;
  createdAt?: string;
}