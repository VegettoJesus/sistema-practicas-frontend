import { PractitionerDocument } from '../data-access/practitioner-document.model';

export function filterDocuments(
  documents: PractitionerDocument[],
  term: string,
  status: string
): PractitionerDocument[] {
  const t = term.toLowerCase().trim();
  return documents.filter(d => {
    const matchesTerm =
      !t ||
      (d.name ?? '').toLowerCase().includes(t) ||
      (d.practitionerName ?? '').toLowerCase().includes(t) ||
      (d.documentTypeName ?? '').toLowerCase().includes(t);

    const matchesStatus =
      status === 'ALL' ||
      (status === 'ACTIVE' && d.active) ||
      (status === 'INACTIVE' && !d.active);

    return matchesTerm && matchesStatus;
  });
}