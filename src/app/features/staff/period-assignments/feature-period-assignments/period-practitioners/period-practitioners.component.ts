import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, Router, ActivatedRoute } from '@angular/router';

import { PeriodAssignmentsStore } from '../../data-access/period-assignments-store.service';
import { PractitionerPeriod } from '../../data-access/practitioner-period.model';
import { PractitionerAvatarComponent, PractitionerCodeBadgeComponent } from '../../ui';
import { ConfirmDialogService } from '@shared/data-access';
import { Practitioner } from '@staff/practitioners';

@Component({
  selector: 'app-period-practitioners',
  standalone: true,
  imports: [
    CommonModule, RouterLink,
    PractitionerAvatarComponent,
    PractitionerCodeBadgeComponent
  ],
  templateUrl: './period-practitioners.component.html',
  styleUrl: './period-practitioners.component.scss'
})
export class PeriodPractitionersComponent {
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private confirmDialog = inject(ConfirmDialogService);
  protected readonly store = inject(PeriodAssignmentsStore);

  saving = signal(false);
  errorMessage = signal<string | null>(null);

  private readonly hasPeriodId = !!this.route.snapshot.paramMap.get('id');

  constructor() {
    if (!this.hasPeriodId) {
      this.router.navigate(['/staff/periods']);
    }
  }

  onSelectPractitioner(e: Event): void {
    this.store.setSelectedPractitioner((e.target as HTMLSelectElement).value);
  }

  async assign(): Promise<void> {
    const pid = this.store.selectedPractitionerId();
    if (!pid) return;

    this.saving.set(true);
    this.errorMessage.set(null);

    try {
      await this.store.assign(pid);
    } catch (err: any) {
      console.error(err);
      this.errorMessage.set(err?.error?.message || 'No se pudo asignar.');
    } finally {
      this.saving.set(false);
    }
  }

  async unassign(assignment: PractitionerPeriod): Promise<void> {
    const p = this.store.practitionerById(assignment.practitionerId);
    const name = p?.nombreCompleto ?? assignment.practitionerName ?? '—';

    const ok = await this.confirmDialog.confirm({
      title: '¿Quitar asignación?',
      message: `Se quitará a "${name}" del período "${this.store.period()?.name}".`,
      confirmText: 'Quitar',
      variant: 'danger'
    });
    if (!ok) return;

    try {
      await this.store.unassign(assignment.id);
    } catch (err) {
      console.error(err);
    }
  }

  formatDate(date?: string): string {
    if (!date) return '—';
    const [y, m, d] = date.split('-');
    return `${d}/${m}/${y}`;
  }

  practitionerName(p?: Practitioner): string {
    return p?.nombreCompleto ?? 'Practicante';
  }

  practitionerCode(p?: Practitioner): string {
    return p?.codigoAlumno ?? p?.codigoUniversitario ?? '—';
  }
}