import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { firstValueFrom } from 'rxjs';

import { CalendarApiService } from '../../data-access/calendar-api.service';
import { CalendarStore } from '../../data-access/calendar-store.service';
import {
  CALENDAR_DAY_TYPES,
  CalendarDayType,
  CalendarPayload
} from '../../data-access/calendar.model';
import { HolidaysApiService, Holiday } from '@staff/holidays';

@Component({
  selector: 'app-calendar-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './calendar-form.component.html',
  styleUrl: './calendar-form.component.scss'
})
export class CalendarFormComponent implements OnInit {
  private fb = inject(FormBuilder);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private calendarService = inject(CalendarApiService);
  private store = inject(CalendarStore);
  private holidayService = inject(HolidaysApiService);

  isEditMode = false;
  entryId: string | null = null;

  loading = signal(false);
  saving = signal(false);
  errorMessage = signal<string | null>(null);

  holidays = signal<Holiday[]>([]);
  dayTypes = CALENDAR_DAY_TYPES;

  form = this.fb.group({
    date: ['', Validators.required],
    dayType: ['LABORABLE' as CalendarDayType, Validators.required],
    name: ['', [Validators.required, Validators.maxLength(150)]],
    holidayId: [null as string | null]
  });

  currentDayType = toSignal(this.form.controls.dayType.valueChanges, {
    initialValue: 'LABORABLE' as CalendarDayType
  });

  showHolidaySelect = computed(() => this.currentDayType() === 'FERIADO');

  ngOnInit(): void {
    this.entryId = this.route.snapshot.paramMap.get('id');
    this.isEditMode = !!this.entryId;

    this.loadData();
  }

  private async loadData(): Promise<void> {
    this.loading.set(true);
    this.errorMessage.set(null);

    try {
      const [holidays, entry] = await Promise.all([
        this.holidayService.listActive(),           
        this.isEditMode && this.entryId
          ? this.calendarService.getById(this.entryId)
          : Promise.resolve(null)
      ]);

      this.holidays.set(holidays);

      if (entry) {
        this.form.patchValue({
          date: entry.date,
          dayType: entry.dayType,
          name: entry.name,
          holidayId: entry.holidayId ?? null
        });
      }
    } catch (err) {
      console.error(err);
      this.errorMessage.set('No se pudieron cargar los datos.');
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
    this.saving.set(true);
    this.errorMessage.set(null);

    const payload: CalendarPayload = {
      date: raw.date ?? '',
      dayType: raw.dayType as CalendarDayType,
      name: raw.name ?? '',
      holidayId: raw.dayType === 'FERIADO' ? (raw.holidayId ?? null) : null
    };

    try {
      if (this.isEditMode && this.entryId) {
        await this.store.update(this.entryId, payload);
      } else {
        await this.store.create(payload);
      }
      this.router.navigate(['/staff/calendar']);
    } catch (err: any) {
      console.error(err);
      this.errorMessage.set(err?.error?.message || 'No se pudo guardar.');
    } finally {
      this.saving.set(false);
    }
  }

  cancel(): void {
    this.router.navigate(['/staff/calendar']);
  }

  hasError(field: string): boolean {
    const c = this.form.get(field);
    return !!c && c.invalid && (c.dirty || c.touched);
  }
}