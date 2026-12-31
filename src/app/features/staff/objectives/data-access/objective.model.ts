export type ObjectiveStatus =
  | 'INICIADO'
  | 'EN_PROCESO'
  | 'EN_REVISION'
  | 'COMPLETADO'
  | 'CANCELADO';

export interface ChecklistItem {
  id: string;
  description: string;
  completed: boolean;
  order: number;
  completedAt?: string;
}

export interface ObjectiveFile {
  id: string;
  name: string;
  url: string;         // /uploads/objetivos/<uuid>.<ext>
  type: string;        // 'PDF' | 'JPG' | 'PNG'
  uploadedByName?: string;
  createdAt?: string;
}

export interface ObjectiveComment {
  id: string;
  content: string;
  authorId?: string;
  authorName?: string;
  authorRole?: string;
  createdAt?: string;
}

export interface Objective {
  id: string;
  title: string;
  description?: string;
  practitionerId: string;
  practitionerName?: string;
  supervisorId?: string;
  supervisorName?: string;
  status: ObjectiveStatus;
  grade?: number;
  startDate?: string;
  dueDate?: string;
  completedAt?: string;
  progressPercent: number;
  totalChecklist: number;
  completedChecklist: number;
  active: boolean;
  createdAt?: string;
  updatedAt?: string;
  checklist?: ChecklistItem[];      
  files?: ObjectiveFile[];          
  comments?: ObjectiveComment[];    
}

export interface ChecklistItemDTO {
  id: string;
  descripcion: string;
  completado: boolean;
  orden: number;
  completadoAt?: string;
}

export interface ObjectiveFileDTO {
  id: string;
  nombre: string;
  archivoUrl: string;
  tipo: string;
  subidoPorNombre?: string;
  createdAt?: string;
}

export interface ObjectiveCommentDTO {
  id: string;
  contenido: string;
  autorId?: string;
  autorNombre?: string;
  autorRol?: string;
  createdAt?: string;
}

export interface ObjectiveDTO {
  id: string;
  titulo: string;
  descripcion?: string;
  practicanteId: string;
  practicanteNombre?: string;
  supervisorId?: string;
  supervisorNombre?: string;
  estado: string;
  calificacion?: number;
  fechaInicio?: string;
  fechaLimite?: string;
  fechaCompletado?: string;
  porcentajeAvance: number;
  totalChecklist: number;
  checklistCompletados: number;
  activo: boolean;
  createdAt?: string;
  updatedAt?: string;
  checklist?: ChecklistItemDTO[];
  archivos?: ObjectiveFileDTO[];
  comentarios?: ObjectiveCommentDTO[];
}

export interface ObjectivePayload {
  title: string;
  description?: string;
  practitionerId: string;
  supervisorId?: string;
  startDate?: string;
  dueDate?: string;
  checklist?: { description: string }[];
}

export interface PractitionerOption {
  id: string;
  name: string;
  code?: string;
}