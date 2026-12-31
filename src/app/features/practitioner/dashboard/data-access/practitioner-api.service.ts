import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { environment } from '@env';
import { AsistenciaDTO } from './asistencia.model';
import { EvaluacionDTO } from './evaluacion.model';
import { PracticanteDTO } from './practicante.model';
import { HorarioDTO } from './horario.model';
import { ResumenDTO } from './resumen.model';
import { CriterioEvaluacionDTO } from './criterio-evaluacion.model';
import { NotaDTO } from './nota.model';
import { HorarioExcepcionDTO } from './horario-excepcion.model';
import { ObjetivoDTO } from './objetivo.model';
import { JustificacionDTO } from './justificacion.model';
import { FeriadoDTO } from './feriado.model';
import {
  DocumentoPracticanteDTO,
  TipoDocumentoDTO
} from './documento.model';

@Injectable({ providedIn: 'root' })
export class PractitionerApiService {
  private http = inject(HttpClient);
  private asistenciaUrl = `${environment.apiUrl}/asistencias`;
  private evaluacionUrl = `${environment.apiUrl}/evaluaciones`;
  private horarioUrl    = `${environment.apiUrl}/horarios`;

  getAsistenciaHoy(): Promise<AsistenciaDTO | null> {
    return firstValueFrom(
      this.http.get<AsistenciaDTO | null>(`${this.asistenciaUrl}/hoy`)
    );
  }

  marcarAsistenciaHoy(): Promise<AsistenciaDTO> {
    return firstValueFrom(
      this.http.post<AsistenciaDTO>(`${this.asistenciaUrl}/marcar`, {})
    );
  }

  getMisAsistencias(): Promise<AsistenciaDTO[]> {
    return firstValueFrom(
      this.http.get<AsistenciaDTO[]>(`${this.asistenciaUrl}/mis-asistencias`)
    );
  }

  getMisEvaluaciones(): Promise<EvaluacionDTO[]> {
    return firstValueFrom(
      this.http.get<EvaluacionDTO[]>(`${this.evaluacionUrl}/mis-evaluaciones`)
    );
  }

  getMiPerfil(): Promise<PracticanteDTO> {
    return firstValueFrom(
      this.http.get<PracticanteDTO>(`${environment.apiUrl}/practicantes/me`)
    );
  }

  getMisHorariosHoy(): Promise<HorarioDTO[]> {
    return firstValueFrom(
      this.http.get<HorarioDTO[]>(`${environment.apiUrl}/horarios/mis-horarios/hoy`)
    );
  }

  getMisHorarios(): Promise<HorarioDTO[]> {
    return firstValueFrom(this.http.get<HorarioDTO[]>(`${this.horarioUrl}/mis-horarios`));
  }

  getResumen(): Promise<ResumenDTO> {
    return firstValueFrom(this.http.get<ResumenDTO>(`${this.asistenciaUrl}/resumen`));
  }

  getMisCriterios(): Promise<CriterioEvaluacionDTO[]> {
    return firstValueFrom(
      this.http.get<CriterioEvaluacionDTO[]>(`${environment.apiUrl}/criterios-evaluacion`)
    );
  }

  getNotasEvaluacion(evaluacionId: string): Promise<NotaDTO[]> {
    return firstValueFrom(
      this.http.get<NotaDTO[]>(`${this.evaluacionUrl}/${evaluacionId}/notas`)
    );
  }

  getMiExcepcionHoy(): Promise<HorarioExcepcionDTO | null> {
    return firstValueFrom(
      this.http.get<HorarioExcepcionDTO | null>(
        `${environment.apiUrl}/horarios-excepciones/mis-excepciones/hoy`
      )
    ).catch(() => null);
  }

  getMisObjetivos(): Promise<ObjetivoDTO[]> {
    return firstValueFrom(
      this.http.get<ObjetivoDTO[]>(`${environment.apiUrl}/objetivos`)
    );
  }

  getMisJustificaciones(): Promise<JustificacionDTO[]> {
    return firstValueFrom(
      this.http.get<JustificacionDTO[]>(
        `${environment.apiUrl}/justificaciones/mis-justificaciones`
      )
    );
  }

  getMisExcepciones(): Promise<HorarioExcepcionDTO[]> {
    return firstValueFrom(
      this.http.get<HorarioExcepcionDTO[]>(
        `${environment.apiUrl}/horarios-excepciones/mis-excepciones`
      )
    );
  }

  getFeriados(): Promise<FeriadoDTO[]> {
    return firstValueFrom(
      this.http.get<FeriadoDTO[]>(`${environment.apiUrl}/feriados`)
    );
  }

  getMisDocumentos(): Promise<DocumentoPracticanteDTO[]> {
    return firstValueFrom(
      this.http.get<DocumentoPracticanteDTO[]>(
        `${environment.apiUrl}/documentos-practicante/mis-documentos`
      )
    );
  }

  getTiposDocumento(): Promise<TipoDocumentoDTO[]> {
    return firstValueFrom(
      this.http.get<TipoDocumentoDTO[]>(`${environment.apiUrl}/tipos-documentos`)
    );
  }
}