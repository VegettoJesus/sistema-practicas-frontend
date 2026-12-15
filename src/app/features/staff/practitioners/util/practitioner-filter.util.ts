import { Practitioner } from '../data-access/practitioner.model';

export function filterPractitioners(
  practitioners: Practitioner[],
  term: string,
  status: string
): Practitioner[] {
  const t = term.toLowerCase().trim();

  return practitioners.filter(p => {
    const matchesTerm =
      !t ||
      (p.nombreCompleto ?? '').toLowerCase().includes(t) ||
      (p.codigoUniversitario ?? '').toLowerCase().includes(t) ||
      (p.universidadNombre ?? '').toLowerCase().includes(t);

    const matchesStatus = status === 'ALL' || p.estado === status;
    return matchesTerm && matchesStatus;
  });
}