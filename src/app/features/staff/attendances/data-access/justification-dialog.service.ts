import { Injectable, signal } from '@angular/core';
import { Justification } from './justification.model';

export interface JustificationDialogOptions {
  attendanceId: string;
  attendanceDate?: string;
  practitionerName?: string;
  existing?: Justification;
  onSuccess?: () => void;
}

@Injectable({ providedIn: 'root' })
export class JustificationDialogService {
  readonly state = signal<JustificationDialogOptions | null>(null);

  open(options: JustificationDialogOptions): void {
    this.state.set(options);
  }

  close(): void {
    const s = this.state();
    this.state.set(null);
    s?.onSuccess?.();
  }
}