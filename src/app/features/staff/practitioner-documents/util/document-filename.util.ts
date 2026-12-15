import { slugify } from '@shared/util';

export function buildSuggestedFileName(
  file: File,
  documentTypeName: string | undefined,
  practitionerName: string | undefined
): string {
  const parts: string[] = [];
  if (documentTypeName) parts.push(slugify(documentTypeName));
  if (practitionerName) parts.push(slugify(practitionerName));

  if (parts.length === 0) {
    const base = file.name.replace(/\.pdf$/i, '');
    parts.push(slugify(base) || 'documento');
  }

  const ts = formatTimestamp(new Date());
  return `${parts.join('-')}-${ts}.pdf`;
}

export function formatTimestamp(d: Date): string {
  const pad = (n: number) => n.toString().padStart(2, '0');
  return `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}-${pad(d.getHours())}${pad(d.getMinutes())}`;
}

export function renamePdfFile(file: File, newName: string): File {
  let name = newName.trim();
  if (!name) name = file.name;
  if (!name.toLowerCase().endsWith('.pdf')) name += '.pdf';
  if (name === file.name) return file;
  return new File([file], name, { type: 'application/pdf' });
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}