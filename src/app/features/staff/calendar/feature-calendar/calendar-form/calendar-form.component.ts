import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { finalize, forkJoin, of } from 'rxjs';

import { CalendarApiService } from '../../data-access/calendar-api.service';
import {
  CALENDAR_DAY_TYPES, CalendarDayType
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

    forkJoin({
      holidays: this.holidayService.listActive(),
      entry: this.isEditMode && this.entryId
        ? this.calendarService.getById(this.entryId)
        : of(null)
    }).pipe(finalize(() => this.loading.set(false))).subscribe({
      next: ({ holidays, entry }) => {
        this.holidays.set(holidays);
        if (entry) {
          this.form.patchValue({
            date: entry.date,
            dayType: entry.dayType,
            name: entry.name,
            holidayId: entry.holidayId ?? null
          });
        }
      },
      error: err => {
        console.error(err);
        this.errorMessage.set('No se pudieron cargar los datos.');
      }
    });
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const raw = this.form.getRawValue();
    this.saving.set(true);
    this.errorMessage.set(null);

    const payload: any = {
      date: raw.date,
      dayType: raw.dayType,
      name: raw.name,
      holidayId: raw.dayType === 'FERIADO' ? raw.holidayId : null
    };

    const request = this.isEditMode && this.entryId
      ? this.calendarService.update(this.entryId, payload)
      : this.calendarService.create(payload);

    request.pipe(finalize(() => this.saving.set(false))).subscribe({
      next: () => this.router.navigate(['/staff/calendar']),
      error: err => {
        console.error(err);
        this.errorMessage.set(err?.error?.message || 'No se pudo guardar.');
      }
    });
  }

  cancel(): void { this.router.navigate(['/staff/calendar']); }

  hasError(field: string): boolean {
    const c = this.form.get(field);
    return !!c && c.invalid && (c.dirty || c.touched);
  }
}