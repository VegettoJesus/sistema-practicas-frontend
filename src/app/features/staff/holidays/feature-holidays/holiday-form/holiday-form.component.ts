import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';

import { HolidaysApiService } from '../../data-access/holidays-api.service';
import { HolidaysStore } from '../../data-access/holidays-store.service';
import { HOLIDAY_TYPES, HolidayPayload, HolidayType } from '../../data-access/holiday.model';

@Component({
  selector: 'app-holiday-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './holiday-form.component.html',
  styleUrl: './holiday-form.component.scss'
})
export class HolidayFormComponent implements OnInit {
  private fb = inject(FormBuilder);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private holidayService = inject(HolidaysApiService);
  private store = inject(HolidaysStore);

  isEditMode = false;
  holidayId: string | null = null;

  loading = signal(false);
  saving = signal(false);
  errorMessage = signal<string | null>(null);

  holidayTypes = HOLIDAY_TYPES;
  months = [
    'Enero','Febrero','Marzo','Abril','Mayo','Junio',
    'Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'
  ];

  form = this.fb.group({
    name: ['', [Validators.required, Validators.maxLength(150)]],
    type: [null as HolidayType | null],
    recurring: [false],
    date: [null as string | null],
    month: [null as number | null],
    day: [null as number | null],
    startTime: [null as string | null],
    endTime: [null as string | null],
    active: [true]
  });

  isRecurring = toSignal(this.form.controls.recurring.valueChanges, {
    initialValue: false
  });

  timeError = computed(() => {
    const s = this.form.controls.startTime.value;
    const e = this.form.controls.endTime.value;
    if (!s || !e) return null;
    return e <= s ? 'La hora de fin debe ser posterior a la de inicio.' : null;
  });

  ngOnInit(): void {
    this.holidayId = this.route.snapshot.paramMap.get('id');
    this.isEditMode = !!this.holidayId;

    if (this.isEditMode && this.holidayId) {
      this.loadHoliday(this.holidayId);
    }
  }

  private async loadHoliday(id: string): Promise<void> {
    this.loading.set(true);
    this.errorMessage.set(null);

    try {
      const h = await this.holidayService.getById(id);
      this.form.patchValue({
        name: h.name,
        type: (h.type as HolidayType) ?? null,
        recurring: h.recurring,
        date: h.date ?? null,
        month: h.month ?? null,
        day: h.day ?? null,
        startTime: h.startTime ? h.startTime.substring(0, 5) : null,
        endTime: h.endTime ? h.endTime.substring(0, 5) : null,
        active: h.active
      });
    } catch (err) {
      console.error(err);
      this.errorMessage.set('No se pudo cargar el feriado.');
    } finally {
      this.loading.set(false);
    }
  }

  async submit(): Promise<void> {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const raw = this.form.getRawValue();

    if (raw.recurring) {
      if (!raw.month || !raw.day) {
        this.errorMessage.set('Para un feriado recurrente, indica mes y día.');
        return;
      }
    } else {
      if (!raw.date) {
        this.errorMessage.set('Para un feriado puntual, indica la fecha.');
        return;
      }
    }

    if (this.timeError()) {
      this.errorMessage.set(this.timeError()!);
      return;
    }

    this.saving.set(true);
    this.errorMessage.set(null);

    const payload: HolidayPayload = {
      name: raw.name ?? '',
      type: raw.type,
      recurring: raw.recurring ?? false,
      date: raw.recurring ? null : raw.date,
      month: raw.recurring ? raw.month : null,
      day: raw.recurring ? raw.day : null,
      startTime: raw.startTime ? `${raw.startTime}:00` : null,
      endTime: raw.endTime ? `${raw.endTime}:00` : null,
      active: raw.active ?? true
    };

    try {
      if (this.isEditMode && this.holidayId) {
        await this.store.update(this.holidayId, payload);
      } else {
        await this.store.create(payload);
      }
      this.router.navigate(['/staff/holidays']);
    } catch (err: any) {
      console.error(err);
      this.errorMessage.set(err?.error?.message || 'No se pudo guardar el feriado.');
    } finally {
      this.saving.set(false);
    }
  }

  cancel(): void { this.router.navigate(['/staff/holidays']); }

  hasError(field: string): boolean {
    const c = this.form.get(field);
    return !!c && c.invalid && (c.dirty || c.touched);
  }
}