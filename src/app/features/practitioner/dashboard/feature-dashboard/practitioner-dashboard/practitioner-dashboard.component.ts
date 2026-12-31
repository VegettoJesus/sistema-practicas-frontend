import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService } from '@core/services/auth.service';
import { ConfirmDialogService } from '@shared/data-access';
import {
  PractitionerApiService,
  AsistenciaDTO,
  PracticanteDTO,
  HorarioDTO,
  HorarioExcepcionDTO,
  ResumenDTO,
  EvaluacionDTO,
  CriterioEvaluacionDTO,
  NotaDTO,
  ObjetivoDTO,
  DocumentoPracticanteDTO,  
  TipoDocumentoDTO, 
  JustificacionDTO,     
  FeriadoDTO,           
  RecordatorioItem,
  RecordatorioSeverity
} from '../../data-access';
import { CircleProgressComponent } from '../../ui';
import { PetalChartComponent, PetalItem } from '@shared/ui';
import { Router } from '@angular/router';

@Component({
  selector: 'app-practitioner-dashboard',
  standalone: true,
  imports: [CommonModule, CircleProgressComponent, PetalChartComponent],
  templateUrl: './practitioner-dashboard.component.html',
  styleUrl: './practitioner-dashboard.component.scss'
})
export class PractitionerDashboardComponent implements OnInit {
  private api     = inject(PractitionerApiService);
  private auth    = inject(AuthService);
  private confirm = inject(ConfirmDialogService);
  private router = inject(Router);
  asistenciaHoy = signal<AsistenciaDTO | null>(null);
  practicante   = signal<PracticanteDTO | null>(null);
  horarioHoy    = signal<HorarioDTO[]>([]);
  excepcionHoy   = signal<HorarioExcepcionDTO | null>(null);
  resumen       = signal<ResumenDTO | null>(null);
  promedio      = signal(0);
  loading       = signal(false);
  marcando      = signal(false);
  objetivos     = signal<ObjetivoDTO[]>([]);
  nombre       = computed(() =>
    this.practicante()?.nombreCompleto?.trim() || this.auth.getNombre()
  );
  area         = computed(() => this.practicante()?.areaNombre || '—');
  carrera      = computed(() => this.practicante()?.carreraNombre || '—');
  tipoPractica = computed(() => this.formatTipoPractica(this.practicante()?.tipoPractica));
  fechaInicio  = computed(() => this.formatFecha(this.practicante()?.fechaInicio));
  fechaFin     = computed(() => this.formatFecha(this.practicante()?.fechaFin));
  asistenciasAll    = signal<AsistenciaDTO[]>([]);
  justificaciones   = signal<JustificacionDTO[]>([]);
  excepcionesAll    = signal<HorarioExcepcionDTO[]>([]);
  feriados          = signal<FeriadoDTO[]>([]);
  documentos     = signal<DocumentoPracticanteDTO[]>([]);
  tiposDocumento = signal<TipoDocumentoDTO[]>([]);
  showRecordatoriosModal = signal(false);

  horarioHoyTexto = computed(() => {
    const ex = this.excepcionHoy();

    if (ex && ex.activo) {
      const tipo = (ex.tipo || '').toUpperCase();

      if (tipo === 'CAMBIO_HORARIO' || tipo === 'HORARIO_ESPECIAL') {
        if (ex.horaInicio && ex.horaFin) {
          return `${this.hhmm(ex.horaInicio)} – ${this.hhmm(ex.horaFin)} · ${this.formatExceptionType(tipo)}`;
        }
      }

      if (tipo === 'VACACIONES' || tipo === 'LIBRE' || tipo === 'PERMISO') {
        return this.formatExceptionType(tipo);
      }
    }

    const list = this.horarioHoy();
    if (!list.length) return 'Sin horario asignado hoy';
    return list
      .map(h => `${this.hhmm(h.horaInicio)} – ${this.hhmm(h.horaFin)}`)
      .join('  ·  ');
  });

  excepcionBloqueaAsistencia = computed(() => {
    const ex = this.excepcionHoy();
    if (!ex || !ex.activo) return false;
    const tipo = (ex.tipo || '').toUpperCase();
    return tipo === 'VACACIONES' || tipo === 'LIBRE' || tipo === 'PERMISO';
  });

  totalHoras      = computed(() => this.resumen()?.totalHoras      ?? 0);
  diasPeriodo     = computed(() => this.resumen()?.diasPeriodo     ?? 0);
  diasCompletados = computed(() => this.resumen()?.diasCompletados ?? 0);
  diasRestantes   = computed(() => this.resumen()?.diasRestantes   ?? 0);
  faltas          = computed(() => this.resumen()?.faltas          ?? 0);
  horasObjetivo   = computed(() => this.resumen()?.horasObjetivo   ?? 0);
  horasPendientes = computed(() => this.resumen()?.horasPendientes ?? 0);
  percentHoras = computed(() => {
    const obj = this.horasObjetivo();
    return obj > 0 ? Math.min(100, (this.totalHoras() / obj) * 100) : 0;
  });

  percentDias = computed(() => {
    const total = this.diasPeriodo();
    if (total === 0) return 0;
    return Math.min(100, ((total - this.diasRestantes()) / total) * 100);
  });

  percentFaltas     = computed(() => (this.faltas() > 0 ? 100 : 0));
  percentPendientes = computed(() => (this.horasPendientes() > 0 ? 100 : 0));
  puedeMarcarEntrada = computed(() => {
    if (this.excepcionBloqueaAsistencia()) return false;
    const a = this.asistenciaHoy();
    return !a || !a.horaEntrada;
  });

  puedeMarcarSalida = computed(() => {
    if (this.excepcionBloqueaAsistencia()) return false;
    const a = this.asistenciaHoy();
    return !!a?.horaEntrada && !a?.horaSalida;
  });
  jornadaCompletada = computed(() => {
    const a = this.asistenciaHoy();
    return !!a?.horaEntrada && !!a?.horaSalida;
  });

  evaluaciones    = signal<EvaluacionDTO[]>([]);
  criterios       = signal<CriterioEvaluacionDTO[]>([]);
  notas           = signal<NotaDTO[]>([]);
  evaluacionActual = signal<EvaluacionDTO | null>(null);

  periodoActualTexto = computed(() => {
    const ev = this.evaluacionActual();
    if (!ev) return 'Sin evaluaciones';
    return ev.periodoNombre ? `Periodo: ${ev.periodoNombre}` : 'Última evaluación';
  });

  promedioActual = computed(() => {
    const ev = this.evaluacionActual();
    if (ev?.promedio != null) return Number(ev.promedio);
    const vals = this.petals().map(p => p.value).filter((v): v is number => v != null);
    if (!vals.length) return 0;
    return +(vals.reduce((a, b) => a + b, 0) / vals.length).toFixed(2);
  });

  petals = computed<PetalItem[]>(() => {
    const notas = this.notas();
    const criterios = this.criterios();
    if (!notas.length) return [];

    const byId = new Map(criterios.map(c => [c.id, c]));
    const hasParents = criterios.some(c => c.activo && c.parentId != null);

    const palette = ['#1e40af','#17b8a6','#65a30d','#f59e0b','#8b5cf6','#ec4899','#0ea5e9','#ef4444'];

    const notaWeight = (n: NotaDTO) => n.pesoAplicado ?? n.criterioPeso ?? 1;

    if (hasParents) {
      const groups = new Map<string, { parent: CriterioEvaluacionDTO; notas: NotaDTO[] }>();

      for (const n of notas) {
        const crit = byId.get(n.criterioId);
        const parentId = crit?.parentId ?? null;
        const parent = parentId ? byId.get(parentId) : null;

        if (parent && parent.activo) {
          if (!groups.has(parent.id)) {
            groups.set(parent.id, { parent, notas: [] });
          }
          groups.get(parent.id)!.notas.push(n);
        } else if (crit && crit.activo && !parentId) {
          if (!groups.has(crit.id)) {
            groups.set(crit.id, { parent: crit, notas: [] });
          }
          groups.get(crit.id)!.notas.push(n);
        }
      }

      return Array.from(groups.values()).map((g, i) => {
        const totalW = g.notas.reduce((acc, n) => acc + notaWeight(n), 0);
        const weighted = g.notas.reduce((acc, n) => acc + n.puntaje * notaWeight(n), 0);
        const avg = totalW > 0 ? weighted / totalW : 0;
        return {
          id: g.parent.id,
          label: g.parent.nombre,
          value: +avg.toFixed(2),
          max: 20,
          color: palette[i % palette.length],
          sublabel: `${g.notas.length} criterio${g.notas.length !== 1 ? 's' : ''}`
        };
      });
    }

    return notas.map((n, i) => {
      const crit = byId.get(n.criterioId);
      return {
        id: n.criterioId,
        label: n.criterioNombre ?? crit?.nombre ?? 'Criterio',
        value: +Number(n.puntaje).toFixed(2),
        max: 20,
        color: palette[i % palette.length],
        sublabel: crit?.peso ? `Peso ${crit.peso}%` : undefined
      };
    });
  });

  recordatoriosAll = computed<RecordatorioItem[]>(() => {
    const items: RecordatorioItem[] = [];

    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);

    const en7Dias = new Date(hoy);
    en7Dias.setDate(hoy.getDate() + 7);

    const hace7Dias = new Date(hoy);
    hace7Dias.setDate(hoy.getDate() - 7);

    for (const o of this.objetivos()) {
      if (o.estado === 'COMPLETADO' || o.estado === 'CANCELADO') continue;

      const limite = o.fechaLimite ? new Date(o.fechaLimite + 'T00:00:00') : null;
      const creado = o.createdAt ? new Date(o.createdAt) : null;
      const avance = o.porcentajeAvance ?? 0;
      const route  = `/practitioner/objectives?focus=${o.id}`;

      if (limite && limite < hoy) {
        const dias = Math.floor((hoy.getTime() - limite.getTime()) / 86_400_000);
        items.push({
          id: 'venc-' + o.id,
          tipo: 'vencido',
          severity: 'danger',
          icon: 'bi-exclamation-octagon-fill',
          titulo: o.titulo,
          detalle: `Venció hace ${dias} día${dias === 1 ? '' : 's'}`,
          objetivoId: o.id,
          fecha: o.fechaLimite ?? undefined,
          route
        });
        continue;
      }

      if (limite && limite <= en7Dias) {
        const dias = Math.ceil((limite.getTime() - hoy.getTime()) / 86_400_000);
        items.push({
          id: 'porv-' + o.id,
          tipo: 'por_vencer',
          severity: 'warning',
          icon: 'bi-hourglass-split',
          titulo: o.titulo,
          detalle: dias === 0 ? 'Vence hoy' : `Vence en ${dias} día${dias === 1 ? '' : 's'}`,
          objetivoId: o.id,
          fecha: o.fechaLimite ?? undefined,
          route
        });
        continue;
      }

      if (o.estado === 'EN_REVISION') {
        items.push({
          id: 'rev-' + o.id,
          tipo: 'en_revision',
          severity: 'info',
          icon: 'bi-eye-fill',
          titulo: o.titulo,
          detalle: 'Esperando revisión del supervisor',
          objetivoId: o.id,
          route
        });
        continue;
      }

      if (creado && creado >= hace7Dias) {
        items.push({
          id: 'nuevo-' + o.id,
          tipo: 'nuevo',
          severity: 'info',
          icon: 'bi-star-fill',
          titulo: o.titulo,
          detalle: 'Nuevo objetivo asignado esta semana',
          objetivoId: o.id,
          route
        });
        continue;
      }

      if (creado && creado < hace7Dias && avance === 0) {
        items.push({
          id: 'sav-' + o.id,
          tipo: 'sin_avance',
          severity: 'warning',
          icon: 'bi-pause-circle-fill',
          titulo: o.titulo,
          detalle: 'Sin avance registrado',
          objetivoId: o.id,
          route
        });
      }
    }

    const justByAsist = new Map<string, JustificacionDTO[]>();
    for (const j of this.justificaciones()) {
      if (!justByAsist.has(j.asistenciaId)) justByAsist.set(j.asistenciaId, []);
      justByAsist.get(j.asistenciaId)!.push(j);
    }

    for (const a of this.asistenciasAll()) {
      if ((a.estado || '').toUpperCase() !== 'FALTA') continue;

      const justs = justByAsist.get(a.id) ?? [];
      const hasValid = justs.some(j => {
        const e = (j.estado || '').toUpperCase();
        return e === 'PENDIENTE' || e === 'APROBADA';
      });
      if (hasValid) continue; 

      const hasRejected = justs.some(j => (j.estado || '').toUpperCase() === 'RECHAZADA');

      if (hasRejected) {
        items.push({
          id: 'falta-rej-' + a.id,
          tipo: 'justificacion_rechazada',
          severity: 'danger',
          icon: 'bi-x-octagon-fill',
          titulo: `Falta del ${this.formatFechaCorta(a.fecha)} rechazada`,
          detalle: 'Tu justificación fue rechazada. Vuelve a enviarla.',
          fecha: a.fecha,
          route: '/practitioner/profile'
        });
      } else {
        items.push({
          id: 'falta-' + a.id,
          tipo: 'falta_sin_justificar',
          severity: 'danger',
          icon: 'bi-exclamation-circle-fill',
          titulo: `Falta del ${this.formatFechaCorta(a.fecha)} sin justificar`,
          detalle: 'Debes justificar esta falta',
          fecha: a.fecha,
          route: '/practitioner/profile'
        });
      }
    }

    for (const ex of this.excepcionesAll()) {
      if (!ex.activo) continue;
      const fecha = new Date(ex.fecha + 'T00:00:00');
      if (fecha < hoy || fecha > en7Dias) continue;

      const dias = Math.ceil((fecha.getTime() - hoy.getTime()) / 86_400_000);
      const cuando = dias === 0 ? 'Hoy' : dias === 1 ? 'Mañana' : `En ${dias} días`;
      const tipoLabel = this.formatExceptionType((ex.tipo || '').toUpperCase());

      items.push({
        id: 'exc-' + ex.id,
        tipo: 'excepcion_proxima',
        severity: 'info',
        icon: 'bi-calendar-event-fill',
        titulo: `${cuando}: ${tipoLabel}`,
        detalle: ex.motivo ?? 'Excepción de horario',
        fecha: ex.fecha,
        route: '/practitioner/calendar'
      });
    }

    for (const f of this.feriados()) {
      if (!f.activo) continue;

      let fecha: Date | null = null;
      if (f.recurrente && f.mes && f.dia) {
        fecha = new Date(hoy.getFullYear(), f.mes - 1, f.dia);
        if (fecha < hoy) {
          fecha = new Date(hoy.getFullYear() + 1, f.mes - 1, f.dia);
        }
      } else if (f.fecha) {
        fecha = new Date(f.fecha + 'T00:00:00');
      }

      if (!fecha) continue;
      if (fecha < hoy || fecha > en7Dias) continue;

      const dias = Math.ceil((fecha.getTime() - hoy.getTime()) / 86_400_000);
      const cuando = dias === 0 ? 'Hoy' : dias === 1 ? 'Mañana' : `En ${dias} días`;

      items.push({
        id: 'fer-' + f.id,
        tipo: 'feriado_proximo',
        severity: 'info',
        icon: 'bi-flag-fill',
        titulo: `${cuando}: ${f.nombre}`,
        detalle: 'Día feriado — no hay labores',
        fecha: `${fecha.getFullYear()}-${String(fecha.getMonth() + 1).padStart(2, '0')}-${String(fecha.getDate()).padStart(2, '0')}`,
        route: '/practitioner/calendar'
      });
    }

    const docs        = this.documentos();
    const tiposDoc    = this.tiposDocumento();
    const tiposById   = new Map(tiposDoc.map(t => [t.id, t]));
    const docsActivos = docs.filter(d => d.activo !== false);

    for (const d of docsActivos) {
      if ((d.estadoAprobacion || '').toUpperCase() !== 'RECHAZADO') continue;

      const tipo = tiposById.get(d.tipoDocumentoId);
      if (tipo && tipo.activo === false) continue; 

      const nombreTipo = d.tipoDocumentoNombre || tipo?.nombre || d.nombre || 'Documento';
      items.push({
        id: 'doc-rec-' + d.id,
        tipo: 'documento_rechazado',
        severity: 'danger',
        icon: 'bi-file-earmark-x-fill',
        titulo: `Documento rechazado: ${nombreTipo}`,
        detalle: d.comentarioAprobacion
          ? `Motivo: ${d.comentarioAprobacion}`
          : 'Debes volver a subirlo',
        route: '/practitioner/files'
      });
    }

    const tiposConDoc = new Set(docsActivos.map(d => d.tipoDocumentoId));
    for (const t of tiposDoc) {
      if (!t.activo) continue;       
      if (!t.obligatorio) continue;  
      if (tiposConDoc.has(t.id)) continue;

      items.push({
        id: 'doc-miss-' + t.id,
        tipo: 'documento_faltante',
        severity: 'warning',
        icon: 'bi-file-earmark-plus-fill',
        titulo: `Falta subir: ${t.nombre}`,
        detalle: t.descripcion || 'Documento obligatorio',
        route: '/practitioner/files'
      });
    }

     const order: Record<RecordatorioSeverity, number> = {
      danger: 0, warning: 1, info: 2, success: 3
    };
    return items.sort((a, b) => order[a.severity] - order[b.severity]);
  });

  recordatorios = computed<RecordatorioItem[]>(() =>
    this.recordatoriosAll().slice(0, 5)
  );

  recordatorioResumen = computed(() => {
    const list = this.recordatoriosAll();
    if (!list.length) return 'Todo al día';

    const faltas  = list.filter(r => r.tipo === 'falta_sin_justificar' || r.tipo === 'justificacion_rechazada').length;
    const docs    = list.filter(r => r.tipo === 'documento_rechazado' || r.tipo === 'documento_faltante').length;
    const venc    = list.filter(r => r.tipo === 'vencido').length;
    const prox    = list.filter(r => r.tipo === 'por_vencer').length;
    const otros   = list.length - faltas - docs - venc - prox;

    const parts: string[] = [];
    if (faltas) parts.push(`${faltas} falta${faltas === 1 ? '' : 's'}`);
    if (docs)   parts.push(`${docs} doc${docs === 1 ? '' : 's'}`);
    if (venc)   parts.push(`${venc} vencido${venc === 1 ? '' : 's'}`);
    if (prox)   parts.push(`${prox} por vencer`);
    if (!parts.length && otros) parts.push(`${otros} aviso${otros === 1 ? '' : 's'}`);

    return parts.join(' · ') || `${list.length} pendiente${list.length === 1 ? '' : 's'}`;
  });

  ngOnInit(): void {
    this.cargarPerfil();
    this.cargarHorarioHoy();
    this.cargarEstado();
    this.cargarResumen();
    this.cargarEvaluacionesYCriterios();
    this.cargarObjetivos();
    this.cargarFaltasYJustificaciones();  
    this.cargarExcepcionesYFeriados();
    this.cargarDocumentos();
  }

  async cargarEvaluacionesYCriterios(): Promise<void> {
    try {
      const [evals, crits] = await Promise.all([
        this.api.getMisEvaluaciones(),
        this.api.getMisCriterios()
      ]);
      this.evaluaciones.set(evals);
      this.criterios.set(crits);

      const sorted = [...evals].sort((a, b) => {
        const fa = a.fechaEvaluacion ?? a.createdAt ?? '';
        const fb = b.fechaEvaluacion ?? b.createdAt ?? '';
        return fb.localeCompare(fa);
      });
      const chosen = sorted.find(e => e.estado === 'COMPLETADA') ?? sorted[0] ?? null;
      this.evaluacionActual.set(chosen);

      if (chosen) {
        const notas = await this.api.getNotasEvaluacion(chosen.id);
        this.notas.set(notas);
      } else {
        this.notas.set([]);
      }
    } catch { /* silencioso */ }
  }

  private formatTipoPractica(t?: string | null): string {
    if (!t) return '—';
    return t.replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, c => c.toUpperCase());
  }

  private formatFecha(f?: string | null): string {
    if (!f) return '—';
    const [y, m, d] = f.split('-').map(Number);
    if (!y || !m || !d) return f;
    return new Intl.DateTimeFormat('es-ES', {
      day: '2-digit', month: 'short', year: 'numeric'
    }).format(new Date(y, m - 1, d));
  }

  private hhmm(time: string): string {
    return time?.length >= 5 ? time.slice(0, 5) : time;
  }

  async cargarPerfil(): Promise<void> {
    try { this.practicante.set(await this.api.getMiPerfil()); } catch { /* empty */ }
  }

  async cargarHorarioHoy(): Promise<void> {
    try {
      const [horarios, excepcion] = await Promise.all([
        this.api.getMisHorariosHoy(),
        this.api.getMiExcepcionHoy()
      ]);
      this.horarioHoy.set(horarios);
      this.excepcionHoy.set(excepcion);
    } catch { /* silencioso */ }
  }

  async cargarEstado(): Promise<void> {
    this.loading.set(true);
    try { this.asistenciaHoy.set(await this.api.getAsistenciaHoy()); }
    catch { this.asistenciaHoy.set(null); }
    finally { this.loading.set(false); }
  }

  async cargarResumen(): Promise<void> {
    try { this.resumen.set(await this.api.getResumen()); } catch { /* empty */ }
  }

  async cargarEvaluaciones(): Promise<void> {
    try {
      const list = await this.api.getMisEvaluaciones();
      const ultima = list.find(e => e.estado === 'COMPLETADA') ?? list[0];
      if (ultima?.promedio != null) this.promedio.set(Number(ultima.promedio));
    } catch { /* empty */ }
  }

  async marcar(): Promise<void> {
    this.marcando.set(true);
    try {
      const data = await this.api.marcarAsistenciaHoy();
      this.asistenciaHoy.set(data);

      this.confirm.confirm({
        title: data.horaSalida ? '¡Salida registrada!' : '¡Entrada registrada!',
        message: data.horaSalida
          ? `Hasta mañana. Has trabajado ${data.minutosTrabajados ?? 0} minutos.`
          : `Bienvenido. Tu entrada fue a las ${data.horaEntrada}.`,
        confirmText: 'Genial',
        cancelText: '',
        variant: 'info'
      });

      this.cargarResumen();   
    } catch (err: any) {
      this.confirm.confirm({
        title: 'Error',
        message: err?.error?.message ?? 'No se pudo registrar la asistencia.',
        confirmText: 'Entendido',
        cancelText: '',
        variant: 'warning'
      });
    } finally {
      this.marcando.set(false);
    }
  }

  private formatExceptionType(t: string): string {
    const map: Record<string, string> = {
      CAMBIO_HORARIO:   'Cambio de horario',
      HORARIO_ESPECIAL: 'Horario especial',
      VACACIONES:       'Vacaciones',
      LIBRE:            'Día libre',
      PERMISO:          'Permiso'
    };
    return map[t] ?? t;
  }

  private formatFechaCorta(f?: string | null): string {
    if (!f) return '—';
    const [y, m, d] = f.split('-').map(Number);
    if (!y || !m || !d) return f;
    return `${String(d).padStart(2, '0')}/${String(m).padStart(2, '0')}`;
  }

  async cargarObjetivos(): Promise<void> {
    try { this.objetivos.set(await this.api.getMisObjetivos()); }
    catch { /* silencioso */ }
  }

  async cargarFaltasYJustificaciones(): Promise<void> {
    try {
      const [asists, justs] = await Promise.all([
        this.api.getMisAsistencias(),
        this.api.getMisJustificaciones()
      ]);
      this.asistenciasAll.set(asists);
      this.justificaciones.set(justs);
    } catch { /* silencioso */ }
  }

  async cargarExcepcionesYFeriados(): Promise<void> {
    try {
      const [excs, fers] = await Promise.all([
        this.api.getMisExcepciones(),
        this.api.getFeriados()
      ]);
      this.excepcionesAll.set(excs);
      this.feriados.set(fers);
    } catch { /* silencioso */ }
  }

  async cargarDocumentos(): Promise<void> {
    try {
      const [docs, tipos] = await Promise.all([
        this.api.getMisDocumentos(),
        this.api.getTiposDocumento()
      ]);
      this.documentos.set(docs);
      this.tiposDocumento.set(tipos);
    } catch { /* silencioso */ }
  }

  onRecordatorioClick(r: RecordatorioItem): void {
    if (r.route) {
      this.router.navigateByUrl(r.route);
      return;
    }
    if (r.objetivoId) {
      this.irAObjetivo(r.objetivoId);
    }
  }

  irAObjetivo(id: string): void {
    this.router.navigate(['/practitioner/objectives'], {
      queryParams: { focus: id }
    });
  }

  verEstadisticas(): void {
    this.router.navigate(['/practitioner/stats']);
  }

  abrirRecordatorios(): void {
    this.showRecordatoriosModal.set(true);
  }

  cerrarRecordatorios(): void {
    this.showRecordatoriosModal.set(false);
  }

  onRecordatorioModalClick(r: RecordatorioItem): void {
    this.cerrarRecordatorios();
    this.onRecordatorioClick(r);
  }

  verTodosObjetivos(): void {
    this.router.navigate(['/practitioner/objectives']);
  }

  
}