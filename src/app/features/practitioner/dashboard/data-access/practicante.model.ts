export interface PracticanteDTO {
  id: string;
  usuarioId: string;
  nombreCompleto: string;

  supervisorId: string | null;
  supervisorNombre: string | null;

  universidadId: string | null;
  universidadNombre: string | null;

  institutoId: string | null;
  institutoNombre: string | null;

  carreraId: string | null;
  carreraNombre: string | null;

  codigoUniversitario: string | null;
  ciclo: string | null;
  fechaInicio: string | null;
  fechaFin: string | null;
  estado: string | null;
  periodicidadEvaluacion: string | null;

  contactoEmergenciaNombre: string | null;
  contactoEmergenciaTelefono: string | null;
  contactoEmergenciaParentesco: string | null;

  codigoAlumno: string | null;
  tipoPractica: string | null;

  areaId: string | null;
  areaNombre: string | null;
}