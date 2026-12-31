import { Component, OnInit, computed, inject, linkedSignal, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AutoFillModalComponent } from '../../ui/auto-fill-modal/auto-fill-modal.component';
import { firstValueFrom } from 'rxjs';

import { EvaluationsApiService } from '../../data-access/evaluations-api.service';
import { NotesApiService } from '../../data-access/notes-api.service';
import { EvaluationsStore } from '../../data-access/evaluations-store.service';
import { Evaluation } from '../../data-access/evaluation.model';
import { Note } from '../../data-access/note.model';

import { canEdit } from '../../util/evaluation-status.util';

import {
  calculateWeightedAverage,
  formatAverage,
  formatWeight,
  gradeStatus
} from '@shared/util';

import { ConfirmDialogService } from '@shared/data-access';
import { EvaluationStatusPillComponent } from '../../ui';

import { CriteriaApiService, Criterion } from '@staff/criteria';
import { UsersApiService } from '@staff/users';
import { PractitionersApiService, Practitioner } from '@staff/practitioners';

interface CriterionGroup {
  parent: Criterion | null;
  items: Criterion[];
}

@Component({
  selector: 'app-evaluation-detail',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterLink,
    EvaluationStatusPillComponent,
    AutoFillModalComponent
  ],
  templateUrl: './evaluation-detail.component.html',
  styleUrl: './evaluation-detail.component.scss'
})
export class EvaluationDetailComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private evaluationService = inject(EvaluationsApiService);
  private noteService = inject(NotesApiService);
  private store = inject(EvaluationsStore);
  private criterionService = inject(CriteriaApiService);
  private practitionerService = inject(PractitionersApiService);
  private userService = inject(UsersApiService);
  private confirmDialog = inject(ConfirmDialogService);

  evaluationId: string | null = null;

  evaluation = signal<Evaluation | null>(null);
  practitioner = signal<Practitioner | null>(null);
  existingNotes = signal<Note[]>([]);
  allCriteria = signal<Criterion[]>([]);
  autoFillCriterion = signal<Criterion | null>(null);

  criteria = computed(() =>
    this.allCriteria().filter(c => c.weight != null)
  );

  groupedCriteria = computed<CriterionGroup[]>(() => {
    const all = this.allCriteria();
    const leaves = all.filter(c => c.weight != null);

    const parentIds = new Set(
      leaves.filter(c => c.parentId).map(c => c.parentId!)
    );
    const parents = all.filter(c => parentIds.has(c.id));

    const groups: CriterionGroup[] = [];
    const ungrouped = leaves.filter(c => !c.parentId);
    if (ungrouped.length > 0) {
      groups.push({ parent: null, items: ungrouped });
    }

    for (const parent of parents) {
      const children = leaves.filter(c => c.parentId === parent.id);
      if (children.length > 0) {
        groups.push({ parent, items: children });
      }
    }
    return groups;
  });

  loading = signal(false);
  saving = signal(false);
  finalizing = signal(false);
  errorMessage = signal<string | null>(null);

  scoresDraft = linkedSignal<Map<string, number | null>>(() => {
    const map = new Map<string, number | null>();
    this.existingNotes().forEach(n => map.set(n.criterionId, n.score));
    return map;
  });

  liveAverage = computed(() =>
    calculateWeightedAverage(this.scoresDraft(), this.criteria())
  );
  gradeLevel = computed(() => gradeStatus(this.liveAverage()));
  allNotesComplete = computed(() => {
    const draft = this.scoresDraft();
    return this.criteria().every(c => {
      const val = draft.get(c.id);
      return val !== undefined && val !== null;
    });
  });

  canModify = computed(() => {
    const ev = this.evaluation();
    if (!ev) return false;
    if (!canEdit(ev.status)) return false;
    if (ev.periodActive === false) return false;
    return true;
  });

  isPeriodInactive = computed(() =>
    this.evaluation()?.periodActive === false
  );

  formatAverage = formatAverage;
  formatWeight = formatWeight;

  ngOnInit(): void {
    this.evaluationId = this.route.snapshot.paramMap.get('id');
    if (!this.evaluationId) {
      this.router.navigate(['/staff/evaluations']);
      return;
    }
    this.load();
  }

  private async load(): Promise<void> {
    this.loading.set(true);
    this.errorMessage.set(null);

    try {
      const evaluation = await this.evaluationService.getById(this.evaluationId!);
      this.evaluation.set(evaluation);

      const [notes, practitioner] = await Promise.all([
        this.noteService.listByEvaluation(this.evaluationId!),
        this.practitionerService.getById(evaluation.practitionerId)   
      ]);

      this.existingNotes.set(notes);
      this.practitioner.set(practitioner);

      const user = await this.userService.getById(practitioner.usuarioId);   
      const areaId = user.areaId;

      const criteria = areaId
        ? await this.criterionService.listByArea(areaId)
        : await this.criterionService.listGlobal();

      this.allCriteria.set(criteria.filter(c => c.active));
    } catch (err) {
      console.error(err);
      this.errorMessage.set('No se pudo cargar el detalle.');
    } finally {
      this.loading.set(false);
    }
  }

  onScoreChange(criterionId: string, event: Event): void {
    const input = event.target as HTMLInputElement;
    let value = input.value === '' ? null : Number(input.value);

    if (value !== null) {
      if (value > 20) { value = 20; input.value = '20'; }
      if (value < 0)  { value = 0;  input.value = '0'; }
    }

    this.scoresDraft.update(draft => {
      const newMap = new Map(draft);
      newMap.set(criterionId, value);
      return newMap;
    });
  }

  getScore(criterionId: string): number | null {
    return this.scoresDraft().get(criterionId) ?? null;
  }

  openAutoFill(c: Criterion): void {
    this.autoFillCriterion.set(c);
  }

  onAutoFillApply(score: number): void {
    const c = this.autoFillCriterion();
    if (!c) return;
    this.scoresDraft.update(draft => {
      const next = new Map(draft);
      next.set(c.id, score);
      return next;
    });
    this.autoFillCriterion.set(null);
  }

  cancelAutoFill(): void {
    this.autoFillCriterion.set(null);
  }

  async saveAll(): Promise<void> {
    if (!this.evaluationId) return;

    const draft = this.scoresDraft();
    const items = this.criteria()
      .filter(c => {
        const v = draft.get(c.id);
        return v !== undefined && v !== null;
      })
      .map(c => ({ criterionId: c.id, score: draft.get(c.id)! }));

    if (items.length === 0) {
      this.errorMessage.set('Debes calificar al menos un criterio.');
      return;
    }

    this.saving.set(true);
    this.errorMessage.set(null);

    try {
      await this.noteService.saveBulk(this.evaluationId, items);
      this.store.reload();  
      await this.load();   
    } catch (err: any) {
      console.error(err);
      this.errorMessage.set(err?.error?.message || 'No se pudieron guardar las notas.');
    } finally {
      this.saving.set(false);
    }
  }

  async finalize(): Promise<void> {
    if (!this.evaluationId) return;

    if (!this.allNotesComplete()) {
      this.errorMessage.set(
        `Faltan ${this.criteria().length - this.scoresDraft().size} criterios por calificar.`
      );
      return;
    }

    const ok = await this.confirmDialog.confirm({
      title: '¿Finalizar evaluación?',
      message: 'Se guardarán las notas actuales y la evaluación no podrá modificarse. ¿Continuar?',
      confirmText: 'Finalizar',
      variant: 'info'
    });
    if (!ok) return;

    this.finalizing.set(true);
    this.errorMessage.set(null);

    const draft = this.scoresDraft();
    const items = this.criteria()
      .filter(c => {
        const v = draft.get(c.id);
        return v !== undefined && v !== null;
      })
      .map(c => ({ criterionId: c.id, score: draft.get(c.id)! }));

    try {
      await this.noteService.saveBulk(this.evaluationId, items);
      await this.evaluationService.finalize(this.evaluationId);
      this.store.reload();
      await this.load();
    } catch (err: any) {
      console.error(err);
      this.errorMessage.set(err?.error?.message || 'No se pudo finalizar.');
    } finally {
      this.finalizing.set(false);
    }
  }

  async annul(): Promise<void> {
    if (!this.evaluationId) return;

    const ok = await this.confirmDialog.confirm({
      title: '¿Anular evaluación?',
      message: 'La evaluación quedará anulada permanentemente.',
      confirmText: 'Anular',
      variant: 'danger'
    });
    if (!ok) return;

    try {
      await this.evaluationService.annul(this.evaluationId);
      this.store.reload();
      await this.load();
    } catch (err: any) {
      this.errorMessage.set(err?.error?.message || 'No se pudo anular.');
    }
  }

  async deleteEvaluation(): Promise<void> {
    if (!this.evaluationId) return;

    const ok = await this.confirmDialog.confirm({
      title: '¿Eliminar evaluación?',
      message: 'Se eliminará la evaluación y sus notas.',
      confirmText: 'Eliminar',
      variant: 'danger'
    });
    if (!ok) return;

    try {
      await this.evaluationService.remove(this.evaluationId);
      this.store.reload();
      this.router.navigate(['/staff/evaluations']);
    } catch (err) {
      console.error(err);
    }
  }
}