import { ApprovalStatus, PractitionerDocument } from '../data-access/practitioner-document.model';

export function approvalStatusLabel(status?: ApprovalStatus): string {
  switch (status) {
    case 'PENDIENTE': return 'Pendiente';
    case 'APROBADO':  return 'Aprobado';
    case 'RECHAZADO': return 'Rechazado';
    default:          return '—';
  }
}

export function approvalStatusClass(status?: ApprovalStatus): string {
  switch (status) {
    case 'PENDIENTE': return 'status-pending';
    case 'APROBADO':  return 'status-approved';
    case 'RECHAZADO': return 'status-rejected';
    default:          return 'status-inactive';
  }
}

export function approvalStatusIcon(status?: ApprovalStatus): string {
  switch (status) {
    case 'PENDIENTE': return 'bi-hourglass-split';
    case 'APROBADO':  return 'bi-check-circle-fill';
    case 'RECHAZADO': return 'bi-x-circle-fill';
    default:          return 'bi-question-circle';
  }
}

export function isPendingApproval(doc: PractitionerDocument): boolean {
  return doc.requiresApproval === true && doc.approvalStatus === 'PENDIENTE';
}