import { DocumentType } from '../data-access/document-type.model';

export function filterDocumentTypes(
  list: DocumentType[],
  term: string,
  status: string
): DocumentType[] {
  const t = term.toLowerCase().trim();
  return list.filter(d => {
    const matchesTerm =
      !t ||
      (d.name ?? '').toLowerCase().includes(t) ||
      (d.description ?? '').toLowerCase().includes(t);

    const matchesStatus =
      status === 'ALL' ||
      (status === 'ACTIVE' && d.active) ||
      (status === 'INACTIVE' && !d.active);

    return matchesTerm && matchesStatus;
  });
}