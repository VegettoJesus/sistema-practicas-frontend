import { Injectable, signal } from '@angular/core';

export type ConfirmVariant = 'danger' | 'warning' | 'info' | 'success';
export type DialogResult = boolean | string | null;

export interface ConfirmOptions {
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  variant?: ConfirmVariant;
}

export interface PromptOptions extends ConfirmOptions {
  inputLabel?: string;
  inputPlaceholder?: string;
  inputRequired?: boolean;
  inputDefaultValue?: string;
}

export interface ConfirmDialogState {
  kind: 'confirm' | 'prompt';
  title: string;
  message: string;
  confirmText: string;
  cancelText: string;
  variant: ConfirmVariant;
  inputLabel?: string;
  inputPlaceholder?: string;
  inputRequired?: boolean;
  inputValue: string;
  resolve: (value: DialogResult) => void;
}

@Injectable({ providedIn: 'root' })
export class ConfirmDialogService {
  readonly state = signal<ConfirmDialogState | null>(null);

  confirm(options: ConfirmOptions): Promise<boolean> {
    return new Promise<boolean>(resolve => {
      this.state.set({
        kind: 'confirm',
        confirmText: 'Confirmar',
        cancelText: 'Cancelar',
        variant: 'danger',
        ...options,
        inputValue: '',
        resolve: (v) => resolve(typeof v === 'boolean' ? v : false)
      });
    });
  }

  prompt(options: PromptOptions): Promise<string | null> {
    return new Promise<string | null>(resolve => {
      this.state.set({
        kind: 'prompt',
        confirmText: 'Confirmar',
        cancelText: 'Cancelar',
        variant: 'danger',
        inputRequired: false,
        inputPlaceholder: '',
        inputLabel: '',
        ...options,
        inputValue: options.inputDefaultValue ?? '',
        resolve: (v) => resolve(typeof v === 'string' ? v : null)
      });
    });
  }

  close(result: DialogResult): void {
    const current = this.state();
    if (!current) return;
    current.resolve(result);
    this.state.set(null);
  }
}