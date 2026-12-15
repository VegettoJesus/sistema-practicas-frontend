import { Component, HostListener, effect, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ConfirmDialogService } from '../../data-access/confirm-dialog.service';

@Component({
  selector: 'app-confirm-dialog',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './confirm-dialog.component.html',
  styleUrl: './confirm-dialog.component.scss'
})
export class ConfirmDialogComponent {
  private confirmService = inject(ConfirmDialogService);

  readonly state = this.confirmService.state;

  inputValue = signal('');

  constructor() {
    effect(() => {
      const s = this.state();
      if (s?.kind === 'prompt') {
        this.inputValue.set(s.inputValue ?? '');
      } else {
        this.inputValue.set('');
      }
    });

    effect(() => {
      const isOpen = !!this.state();
      document.body.style.overflow = isOpen ? 'hidden' : '';
    });
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    const s = this.state();
    if (!s) return;
    this.confirmService.close(s.kind === 'prompt' ? null : false);
  }

  onConfirm(): void {
    const s = this.state();
    if (!s) return;

    if (s.kind === 'prompt') {
      this.confirmService.close(this.inputValue().trim());
    } else {
      this.confirmService.close(true);
    }
  }

  onCancel(): void {
    const s = this.state();
    if (!s) return;
    this.confirmService.close(s.kind === 'prompt' ? null : false);
  }

  onBackdropClick(event: MouseEvent): void {
    if (event.target === event.currentTarget) {
      this.onCancel();
    }
  }

  onInputChange(event: Event): void {
    this.inputValue.set((event.target as HTMLTextAreaElement).value);
  }

  iconFor(variant: string | undefined): string {
    switch (variant) {
      case 'danger':  return 'bi-exclamation-octagon-fill';
      case 'warning': return 'bi-exclamation-triangle-fill';
      case 'info':    return 'bi-info-circle-fill';
      default:        return 'bi-question-circle-fill';
    }
  }
}