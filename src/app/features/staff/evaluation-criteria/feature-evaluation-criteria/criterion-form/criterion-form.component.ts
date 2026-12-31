import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';

import { CriteriaApiService } from '../../data-access/criteria-api.service';
import { CriteriaStore } from '../../data-access/criteria-store.service';
import { AutoFillSource, Criterion, CriterionPayload } from '../../data-access/criterion.model';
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
  private store = inject(CriteriaStore);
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
    autoFillSource: [null as AutoFillSource | null],   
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
    this.loadData();
  }

  private async loadData(): Promise<void> {
    this.loading.set(true);
    this.errorMessage.set(null);

    try {
      const [areas, criterion] = await Promise.all([
        this.areaService.list(),
        this.isEditMode && this.criterionId
          ? this.criterionService.getById(this.criterionId)
          : Promise.resolve(null)
      ]);

      this.areas.set(areas);

      if (criterion) {
        this.form.patchValue({
          name: criterion.name,
          description: criterion.description ?? '',
          weight: criterion.weight,
          areaId: criterion.areaId,
          parentId: criterion.parentId ?? null,
          active: criterion.active,
          autoFillSource: criterion.autoFillSource ?? null
        });
      }

      await this.loadCriteriaForArea(this.form.controls.areaId.value ?? null);

      this.form.controls.areaId.valueChanges.subscribe(id => {
        this.loadCriteriaForArea(id ?? null);
        this.form.controls.parentId.setValue(null);
      });
    } catch (err) {
      console.error(err);
      this.errorMessage.set('No se pudieron cargar los datos.');
    } finally {
      this.loading.set(false);
    }
  }

  private async loadCriteriaForArea(areaId: string | null): Promise<void> {
    try {
      const list = areaId
        ? await this.criterionService.listByArea(areaId)
        : await this.criterionService.listGlobal();
      this.existingCriteriaInArea.set(list);
    } catch (err) {
      console.error(err);
    }
  }

  async submit(): Promise<void> {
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

    const payload: CriterionPayload = {
      name: raw.name ?? '',
      description: raw.description || undefined,
      weight: weight,
      areaId: raw.areaId,
      parentId: raw.parentId,
      autoFillSource: raw.autoFillSource ?? null,  
      active: raw.active ?? true
    };

    try {
      if (this.isEditMode && this.criterionId) {
        await this.store.update(this.criterionId, payload);
      } else {
        await this.store.create(payload);
      }
      this.router.navigate(['/staff/evaluation-criteria']);
    } catch (err: any) {
      console.error(err);
      this.errorMessage.set(err?.error?.message || 'No se pudo guardar.');
    } finally {
      this.saving.set(false);
    }
  }

  cancel(): void {
    this.router.navigate(['/staff/evaluation-criteria']);
  }

  hasError(field: string): boolean {
    const c = this.form.get(field);
    return !!c && c.invalid && (c.dirty || c.touched);
  }
}