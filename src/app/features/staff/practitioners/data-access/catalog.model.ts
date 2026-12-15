export interface CatalogItem {
  id: string;
  nombre: string;
}

export interface UsuarioSummary {
  id: string;
  nombre: string;
  apellido: string;
  email: string;
  roles: string[];
  activo: boolean;
}