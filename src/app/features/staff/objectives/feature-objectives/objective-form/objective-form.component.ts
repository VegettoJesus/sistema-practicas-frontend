import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators, FormArray, FormControl } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

import { ObjectivesApiService } from '../../data-access/objectives-api.service';
import { ObjectivesStore } from '../../data-access/objectives-store.service';
import { PractitionersLookupService } from '../../data-access/practitioners-lookup.service';
import { ObjectivePayload, PractitionerOption } from '../../data-access/objective.model';

@Component({
  selector: 'app-objective-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './objective-form.component.html',
  styleUrl: './objective-form.component.scss'
})
export class ObjectiveFormComponent implements OnInit {
  private fb = inject(FormBuilder);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private api = inject(ObjectivesApiService);
  private store = inject(ObjectivesStore);
  private lookup = inject(PractitionersLookupService);

  isEditMode = false;
  objectiveId: string | null = null;

  loading = signal(false);
  saving = signal(false);
  errorMessage = signal<string | null>(null);
  practitioners = signal<PractitionerOption[]>([]);

  form = this.fb.group({
    title: ['', [Validators.required, Validators.maxLength(200)]],
    description: ['', [Validators.maxLength(2000)]],
    practitionerId: ['', [Validators.required]],
    startDate: [null as string | null],
    dueDate: [null as string | null],
    checklist: this.fb.array<FormControl<string>>([])
  });

  get checklist(): FormArray<FormControl<string>> {
    return this.form.get('checklist') as FormArray<FormControl<string>>;
  }

  ngOnInit(): void {
    this.objectiveId = this.route.snapshot.paramMap.get('id');
    this.isEditMode = !!this.objectiveId;

    if (this.isEditMode && this.objectiveId) {
      this.loadEditModeData(this.objectiveId);
    } else {
      this.loadPractitioners();
    }
  }

  private async loadPractitioners(): Promise<void> {
    try {
      const list = await this.lookup.list();
      this.practitioners.set(list);
    } catch {/* silencioso */}
  }

  private async loadEditModeData(id: string): Promise<void> {
    this.loading.set(true);
    this.errorMessage.set(null);
    try {
      const [obj, practitioners] = await Promise.all([
        this.api.getById(id),
        this.lookup.list()
      ]);
      this.practitioners.set(practitioners);

      this.form.patchValue({
        title: obj.title ?? '',
        description: obj.description ?? '',
        practitionerId: obj.practitionerId,
        startDate: obj.startDate ?? null,
        dueDate: obj.dueDate ?? null
      });

      this.checklist.clear();
    } catch {
      this.errorMessage.set('No se pudieron cargar los datos del objetivo.');
    } finally {
      this.loading.set(false);
    }
  }

  addChecklistItem(): void {
    this.checklist.push(this.fb.control('', { nonNullable: true, validators: [Validators.maxLength(300)] }));
  }

  removeChecklistItem(i: number): void {
    this.checklist.removeAt(i);
  }

  async submit(): Promise<void> {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }

    this.saving.set(true);
    this.errorMessage.set(null);
    const raw = this.form.getRawValue();

    const payload: ObjectivePayload = {
      title: raw.title ?? '',
      description: raw.description || undefined,
      practitionerId: raw.practitionerId ?? '',
      startDate: raw.startDate ?? undefined,
      dueDate: raw.dueDate ?? undefined,
      checklist: this.isEditMode
        ? undefined
        : (raw.checklist ?? [])
            .map(c => (c ?? '').trim())
            .filter(Boolean)
            .map(desc => ({ description: desc }))
    };

    try {
      if (this.isEditMode && this.objectiveId) {
        await this.store.update(this.objectiveId, payload);
        this.router.navigate(['/staff/objectives', this.objectiveId]);
      } else {
        const created = await this.store.create(payload);
        this.router.navigate(['/staff/objectives', created.id]);
      }
    } catch (err: any) {
      this.errorMessage.set(err?.error?.message || 'No se pudo guardar el objetivo.');
    } finally {
      this.saving.set(false);
    }
  }

  cancel(): void { this.router.navigate(['/staff/objectives']); }

  hasError(field: string): boolean {
    const c = this.form.get(field);
    return !!c && c.invalid && (c.dirty || c.touched);
  }

  practitionerLabel(p: PractitionerOption): string {
    return p.code ? `${p.name} · ${p.code}` : p.name;
  }
}