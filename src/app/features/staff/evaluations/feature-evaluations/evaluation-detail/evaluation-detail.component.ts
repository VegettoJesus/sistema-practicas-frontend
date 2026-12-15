import { Component, OnInit, computed, inject, linkedSignal, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { finalize, forkJoin, switchMap } from 'rxjs';

import { EvaluationsApiService } from '../../data-access/evaluations-api.service';
import { NotesApiService } from '../../data-access/notes-api.service';
import { Evaluation } from '../../data-access/evaluation.model';
import { Note } from '../../data-access/note.model';

import {
  evaluationStatusLabel,
  evaluationStatusColor,
  canEdit
} from '../../util/evaluation-status.util';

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
    EvaluationStatusPillComponent
  ],
  templateUrl: './evaluation-detail.component.html',
  styleUrl: './evaluation-detail.component.scss'
})
export class EvaluationDetailComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private evaluationService = inject(EvaluationsApiService);
  private noteService = inject(NotesApiService);
  private criterionService = inject(CriteriaApiService);
  private practitionerService = inject(PractitionersApiService);
  private confirmDialog = inject(ConfirmDialogService);
  private fb = inject(FormBuilder);
  private userService = inject(UsersApiService);

  evaluationId: string | null = null;

  evaluation = signal<Evaluation | null>(null);
  practitioner = signal<Practitioner | null>(null);
  existingNotes = signal<Note[]>([]);
  allCriteria = signal<Criterion[]>([]);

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
  statusLabel = evaluationStatusLabel;
  statusColor = evaluationStatusColor;

  ngOnInit(): void {
    this.evaluationId = this.route.snapshot.paramMap.get('id');
    if (!this.evaluationId) {
      this.router.navigate(['/staff/evaluations']);
      return;
    }
    this.load();
  }

  private load(): void {
    this.loading.set(true);
    this.errorMessage.set(null);

    this.evaluationService.getById(this.evaluationId!).subscribe({
      next: evaluation => {
        this.evaluation.set(evaluation);

        forkJoin({
          notes: this.noteService.listByEvaluation(this.evaluationId!),
          practitioner: this.practitionerService.getById(evaluation.practitionerId)
        }).subscribe({
          next: ({ notes, practitioner }) => {
            this.existingNotes.set(notes);
            this.practitioner.set(practitioner);

            this.userService.getById(practitioner.usuarioId).subscribe({
              next: user => {
                const areaId = user.areaId;
                const req$ = areaId
                  ? this.criterionService.listByArea(areaId)
                  : this.criterionService.listGlobal();

                req$.subscribe({
                  next: criteria => {
                    this.allCriteria.set(criteria.filter(c => c.active));
                    this.loading.set(false);
                  },
                  error: err => {
                    console.error(err);
                    this.errorMessage.set('No se pudieron cargar los criterios.');
                    this.loading.set(false);
                  }
                });
              },
              error: err => {
                console.error(err);
                this.errorMessage.set('No se pudo cargar el usuario del practicante.');
                this.loading.set(false);
              }
            });
          },
          error: err => {
            console.error(err);
            this.errorMessage.set('No se pudo cargar el detalle.');
            this.loading.set(false);
          }
        });
      },
      error: err => {
        console.error(err);
        this.errorMessage.set('No se pudo cargar la evaluación.');
        this.loading.set(false);
      }
    });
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

  saveAll(): void {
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

    this.noteService.saveBulk(this.evaluationId, items).pipe(
      finalize(() => this.saving.set(false))
    ).subscribe({
      next: notes => {
        this.existingNotes.set(notes);
        this.load();
      },
      error: err => {
        console.error(err);
        this.errorMessage.set(err?.error?.message || 'No se pudieron guardar las notas.');
      }
    });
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

    this.noteService.saveBulk(this.evaluationId, items).pipe(
      switchMap(() => this.evaluationService.finalize(this.evaluationId!)),
      finalize(() => this.finalizing.set(false))
    ).subscribe({
      next: () => this.load(),
      error: err => {
        console.error(err);
        this.errorMessage.set(err?.error?.message || 'No se pudo finalizar.');
      }
    });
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

    this.evaluationService.annul(this.evaluationId).subscribe({
      next: () => this.load(),
      error: err => this.errorMessage.set(err?.error?.message || 'No se pudo anular.')
    });
  }

  deleteEvaluation(): void {
    if (!this.evaluationId) return;

    this.confirmDialog.confirm({
      title: '¿Eliminar evaluación?',
      message: 'Se eliminará la evaluación y sus notas.',
      confirmText: 'Eliminar',
      variant: 'danger'
    }).then(ok => {
      if (!ok) return;
      this.evaluationService.remove(this.evaluationId!).subscribe({
        next: () => this.router.navigate(['/staff/evaluations']),
        error: err => console.error(err)
      });
    });
  }
}