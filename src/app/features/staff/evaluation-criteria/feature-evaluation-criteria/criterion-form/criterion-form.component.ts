import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { finalize, forkJoin, of } from 'rxjs';
import { toSignal } from '@angular/core/rxjs-interop';

import { CriteriaApiService } from '../../data-access/criteria-api.service';
import { Criterion } from '../../data-access/criterion.model';
import { AreasApiService, Area } from '@staff/areas';
import { formatWeight } from '@shared/util';

@Component({
  selector: 'app-criterion-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './criterion-form.component.html',
  styleUrl: './criterion-form.component.scss'
})
export class CriterionFormComponent implements OnInit {
  private fb = inject(FormBuilder);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private criterionService = inject(CriteriaApiService); 
  private areaService = inject(AreasApiService);        

  isEditMode = false;
  criterionId: string | null = null;

  loading = signal(false);
  saving = signal(false);
  errorMessage = signal<string | null>(null);

  areas = signal<Area[]>([]);
  existingCriteriaInArea = signal<Criterion[]>([]);
  formatWeight = formatWeight;

  form = this.fb.group({
    name: ['', [Validators.required, Validators.maxLength(150)]],
    description: ['', [Validators.maxLength(250)]],
    weight: [null as number | null, [Validators.min(0.01), Validators.max(100)]],
    areaId: [null as string | null],
    parentId: [null as string | null],
    active: [true]
  });

  private weightSignal = toSignal(this.form.controls.weight.valueChanges, {
    initialValue: this.form.controls.weight.value
  });

  private areaIdSignal = toSignal(this.form.controls.areaId.valueChanges, {
    initialValue: this.form.controls.areaId.value
  });

  currentAreaWeightSum = computed(() => {
    return this.existingCriteriaInArea()
      .filter(c => c.active && c.id !== this.criterionId)
      .reduce((sum, c) => sum + (c.weight ?? 0), 0);
  });

  availableWeight = computed(() => {
    const current = this.currentAreaWeightSum();
    const adding = this.weightSignal() ?? 0;
    return 100 - current - adding;
  });

  parentOptions = computed(() => {
    return this.existingCriteriaInArea().filter(c =>
      c.active && c.id !== this.criterionId && (!c.parentId || c.parentId === '')
    );
  });

  ngOnInit(): void {
    this.criterionId = this.route.snapshot.paramMap.get('id');
    this.isEditMode = !!this.criterionId;

    forkJoin({
      areas: this.areaService.list(),
      criterion: this.isEditMode && this.criterionId
        ? this.criterionService.getById(this.criterionId)
        : of(null)
    }).subscribe({
      next: ({ areas, criterion }) => {
        this.areas.set(areas);

        if (criterion) {
          this.form.patchValue({
            name: criterion.name,
            description: criterion.description ?? '',
            weight: criterion.weight,
            areaId: criterion.areaId,
            parentId: criterion.parentId ?? null,
            active: criterion.active
          });
        }

        this.loadCriteriaForArea(this.form.controls.areaId.value ?? null);

        this.form.controls.areaId.valueChanges.subscribe(id => {
          this.loadCriteriaForArea(id ?? null);
          this.form.controls.parentId.setValue(null);
        });
      },
      error: err => {
        console.error(err);
        this.errorMessage.set('No se pudieron cargar los datos.');
      }
    });
  }

  private loadCriteriaForArea(areaId: string | null): void {
    const req$ = areaId
      ? this.criterionService.listByArea(areaId)
      : this.criterionService.listGlobal();

    req$.subscribe({
      next: list => this.existingCriteriaInArea.set(list),
      error: err => console.error(err)
    });
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const raw = this.form.getRawValue();

    const rawWeight = raw.weight;
    const weightIsEmpty = rawWeight === null || rawWeight === undefined || rawWeight === ('' as any);
    const weight = weightIsEmpty ? null : Number(rawWeight);

    if (weight !== null && (isNaN(weight) || weight < 0.01)) {
      this.errorMessage.set('El peso debe ser mayor a 0.');
      return;
    }

    if (weight !== null && this.availableWeight() < 0) {
      this.errorMessage.set(
        `El peso total del área excedería 100%. Disponible: ${formatWeight(100 - this.currentAreaWeightSum())}`
      );
      return;
    }

    this.saving.set(true);
    this.errorMessage.set(null);

    const payload: any = {
      name: raw.name,
      description: raw.description || undefined,
      weight: weight,
      areaId: raw.areaId,
      parentId: raw.parentId,
      active: raw.active
    };

    const request = this.isEditMode && this.criterionId
      ? this.criterionService.update(this.criterionId, payload)
      : this.criterionService.create(payload);

    request.pipe(finalize(() => this.saving.set(false))).subscribe({
      next: () => this.router.navigate(['/staff/evaluation-criteria']),
      error: err => {
        console.error(err);
        this.errorMessage.set(err?.error?.message || 'No se pudo guardar.');
      }
    });
  }

  cancel(): void {
    this.router.navigate(['/staff/evaluation-criteria']);
  }

  hasError(field: string): boolean {
    const c = this.form.get(field);
    return !!c && c.invalid && (c.dirty || c.touched);
  }
}