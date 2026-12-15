export interface ScheduleLike {
  practicanteId: string;
  diaSemana: number;
  horaInicio: string;
  horaFin: string;
  vigenteDesde?: string;
  vigenteHasta?: string | null;
  activo?: boolean;
}

export interface ScheduleExceptionLike {
  practicanteId: string;
  fecha: string;
  horaInicio?: string | null;
  horaFin?: string | null;
  tipo: string;
  activo?: boolean;
}

export interface ShiftResolution {
  exempt: boolean;
  hasSchedule: boolean;
  horaFinMin: number | null;
}

export function getDayOfWeek1To7(dateStr: string): number {
  const dow = new Date(`${dateStr}T12:00:00`).getDay();
  return dow === 0 ? 7 : dow;
}

export function parseTimeToMinutes(t?: string | null): number | null {
  if (!t) return null;
  const [h, m] = t.split(':');
  const hh = Number(h);
  const mm = Number(m ?? 0);
  if (Number.isNaN(hh) || Number.isNaN(mm)) return null;
  return hh * 60 + mm;
}

export function resolveShiftForPractitioner(
  practicanteId: string,
  dateStr: string,
  schedules: ScheduleLike[],
  scheduleExceptions: ScheduleExceptionLike[]
): ShiftResolution {
  const exc = scheduleExceptions.find(
    e => e.practicanteId === practicanteId &&
         e.fecha === dateStr &&
         e.activo !== false
  );

  if (exc) {
    const tipo = (exc.tipo ?? '').toUpperCase().trim();
    if (['LIBRE', 'PERMISO', 'VACACIONES', 'FERIADO'].includes(tipo)) {
      return { exempt: true, hasSchedule: false, horaFinMin: null };
    }
    if (exc.horaInicio && exc.horaFin) {
      return {
        exempt: false,
        hasSchedule: true,
        horaFinMin: parseTimeToMinutes(exc.horaFin)
      };
    }
  }

  const dow = getDayOfWeek1To7(dateStr);
  const matching = schedules.filter(s =>
    s.practicanteId === practicanteId &&
    s.activo !== false &&
    s.diaSemana === dow &&
    (!s.vigenteDesde || dateStr >= s.vigenteDesde) &&
    (!s.vigenteHasta || dateStr <= s.vigenteHasta)
  );

  if (matching.length === 0) {
    const hasAnySchedule = schedules.some(
      s => s.practicanteId === practicanteId && s.activo !== false
    );
    return {
      exempt: false,
      hasSchedule: !hasAnySchedule,
      horaFinMin: null
    };
  }

  const maxEnd = Math.max(
    ...matching
      .map(s => parseTimeToMinutes(s.horaFin))
      .filter((v): v is number => v !== null)
  );

  return {
    exempt: false,
    hasSchedule: true,
    horaFinMin: Number.isFinite(maxEnd) ? maxEnd : null
  };
}