import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

import { ObjectivesStore } from '../../data-access/objectives-store.service';
import { Objective } from '../../data-access/objective.model';
import { ObjectiveStatusPillComponent } from '../../ui';

@Component({
  selector: 'app-practitioner-objective-list',
  standalone: true,
  imports: [CommonModule, RouterLink, ObjectiveStatusPillComponent],
  templateUrl: './objective-list.component.html',
  styleUrl: './objective-list.component.scss'
})
export class ObjectiveListComponent {
  protected readonly store = inject(ObjectivesStore);

  onSearch(e: Event): void {
    this.store.setSearch((e.target as HTMLInputElement).value);
  }

  onStatusChange(e: Event): void {
    this.store.setStatus((e.target as HTMLSelectElement).value as any);
  }

  truncate(s?: string, max = 100): string {
    if (!s) return '';
    return s.length > max ? s.substring(0, max) + '…' : s;
  }

  daysLeft(o: Objective): string {
    if (!o.dueDate) return 'Sin fecha';
    const due = new Date(o.dueDate).getTime();
    const diff = Math.ceil((due - Date.now()) / (1000 * 60 * 60 * 24));
    if (diff < 0) return `Vencido hace ${Math.abs(diff)} días`;
    if (diff === 0) return 'Vence hoy';
    if (diff === 1) return 'Vence mañana';
    return `${diff} días restantes`;
  }

  urgencyClass(o: Objective): string {
    if (!o.dueDate || o.status === 'COMPLETADO' || o.status === 'CANCELADO') return '';
    const due = new Date(o.dueDate).getTime();
    const diff = Math.ceil((due - Date.now()) / (1000 * 60 * 60 * 24));
    if (diff < 0) return 'urgent';
    if (diff <= 3) return 'soon';
    return '';
  }
}