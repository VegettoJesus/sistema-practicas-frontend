import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { finalize, forkJoin } from 'rxjs';
import { toSignal } from '@angular/core/rxjs-interop';

import { PractitionersApiService } from '../../data-access/practitioners-api.service';
import { CatalogApiService } from '../../data-access/catalog-api.service';
import {
  CatalogItem,
  EvaluationFrequency,
  PracticeType,
  Practitioner,
  PractitionerStatus,
  UsuarioSummary
} from '../../data-access';

import { roleLabel } from '@staff/users';

export type InstitutionType = 'UNIVERSITY' | 'INSTITUTE';

@Component({
  selector: 'app-practitioner-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './practitioner-form.component.html',
  styleUrl: './practitioner-form.component.scss'
})
export class PractitionerFormComponent implements OnInit {
  private fb = inject(FormBuilder);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private practitionerService = inject(PractitionersApiService);  
  private catalog = inject(CatalogApiService);                   

  isEditMode = false;
  practitionerId: string | null = null;
  loading = signal(false);
  saving = signal(false);
  errorMessage: string | null = null;

  users = signal<UsuarioSummary[]>([]);
  supervisors = signal<UsuarioSummary[]>([]);
  universities = signal<CatalogItem[]>([]);
  institutes = signal<CatalogItem[]>([]);
  careers = signal<CatalogItem[]>([]);

  statuses: PractitionerStatus[] = ['ACTIVO', 'INACTIVO', 'RETIRADO'];
  frequencies: EvaluationFrequency[] = ['MENSUAL', 'BIMESTRAL', 'TRIMESTRAL', 'SEMESTRAL', 'ANUAL'];

  practiceTypes: { value: PracticeType; label: string }[] = [
    { value: 'PRE_PROFESIONAL', label: 'Pre Profesional' },
    { value: 'PROFESIONAL', label: 'Profesional' }
  ];

  form = this.fb.group({
    usuarioId: ['', Validators.required],
    codigoAlumno: [{ value: '', disabled: true }],
    tipoPractica: ['PRE_PROFESIONAL' as PracticeType, Validators.required],
    supervisorId: [null as string | null],
    institutionType: ['UNIVERSITY' as InstitutionType],
    universidadId: [null as string | null],
    institutoId: [null as string | null],
    carreraId: [null as string | null],
    codigoUniversitario: [''],
    ciclo: [''],
    fechaInicio: [null as string | null],
    fechaFin: [null as string | null],
    estado: ['ACTIVO' as PractitionerStatus],
    periodicidadEvaluacion: [null as EvaluationFrequency | null],
    contactoEmergenciaNombre: [''],
    contactoEmergenciaTelefono: [''],
    contactoEmergenciaParentesco: ['']
  });

  institutionType = toSignal(this.form.controls.institutionType.valueChanges, {
    initialValue: 'UNIVERSITY' as InstitutionType
  });

  ngOnInit(): void {
    this.practitionerId = this.route.snapshot.paramMap.get('id');
    this.isEditMode = !!this.practitionerId;

    this.form.controls.institutionType.valueChanges.subscribe(type => {
      if (type === 'UNIVERSITY') {
        this.form.controls.institutoId.setValue(null);
      } else {
        this.form.controls.universidadId.setValue(null);
      }
    });

    if (this.isEditMode && this.practitionerId) {
      this.loadEditModeData(this.practitionerId);
    } else {
      this.loadCatalogs();
    }
  }

  private loadEditModeData(id: string): void {
    this.loading.set(true);
    this.errorMessage = null;

    forkJoin({
      users: this.catalog.getUsers(),
      universities: this.catalog.getUniversidades(),
      institutes: this.catalog.getInstitutos(),
      careers: this.catalog.getCarreras(),
      practitioner: this.practitionerService.getById(id),
      takenUserIds: this.practitionerService.getRegistredUserIds()
    }).pipe(
      finalize(() => this.loading.set(false))
    ).subscribe({
      next: ({ users, universities, institutes, careers, practitioner, takenUserIds }) => {
        this.applyCatalogs(
          users,
          universities,
          institutes,
          careers,
          practitioner.supervisorId ?? null,
          takenUserIds,
          practitioner.usuarioId
        );
        queueMicrotask(() => this.patchPractitioner(practitioner));
      },
      error: err => {
        console.error('Error cargando datos:', err);
        this.errorMessage = 'No se pudieron cargar los datos del practicante.';
      }
    });
  }

  private loadCatalogs(): void {
    this.loading.set(true);
    this.errorMessage = null;

    forkJoin({
      users: this.catalog.getUsers(),
      universities: this.catalog.getUniversidades(),
      institutes: this.catalog.getInstitutos(),
      careers: this.catalog.getCarreras(),
      takenUserIds: this.practitionerService.getRegistredUserIds()
    }).pipe(
      finalize(() => this.loading.set(false))
    ).subscribe({
      next: ({ users, universities, institutes, careers, takenUserIds }) => {
        this.applyCatalogs(
          users, universities, institutes, careers,
          null, takenUserIds
        );
      },
      error: err => {
        console.error('Error cargando catálogos:', err);
        this.errorMessage = 'No se pudieron cargar los catálogos.';
      }
    });
  }

  private applyCatalogs(
    users: UsuarioSummary[],
    universities: CatalogItem[],
    institutes: CatalogItem[],
    careers: CatalogItem[],
    currentSupervisorId: string | null = null,
    takenUserIds: string[] = [],
    currentUsuarioId: string | null = null
  ): void {
    const taken = new Set(takenUserIds);

    this.users.set(
      users.filter(u => {
        if (!u.activo) return false;
        if (!u.roles.includes('PRACTICANTE')) return false;

        if (taken.has(u.id)) {
          return u.id === currentUsuarioId;
        }
        return true;
      })
    );

    this.supervisors.set(
      users.filter(u => {
        if (!u.activo) return false;
        if (u.roles.includes('PRACTICANTE')) {
          return u.id === currentSupervisorId;
        }
        return true;
      })
    );

    this.universities.set(universities);
    this.institutes.set(institutes);
    this.careers.set(careers);
  }

  private patchPractitioner(p: Practitioner): void {
    try {
      const type: InstitutionType = p.institutoId ? 'INSTITUTE' : 'UNIVERSITY';

      this.form.patchValue({
        usuarioId: p.usuarioId,
        codigoAlumno: p.codigoAlumno ?? 'Se generará automáticamente',
        tipoPractica: (p.tipoPractica as PracticeType) ?? 'PRE_PROFESIONAL',
        supervisorId: p.supervisorId ?? null,
        institutionType: type,
        universidadId: p.universidadId ?? null,
        institutoId: p.institutoId ?? null,
        carreraId: p.carreraId ?? null,
        codigoUniversitario: p.codigoUniversitario ?? '',
        ciclo: p.ciclo ?? '',
        fechaInicio: p.fechaInicio ?? null,
        fechaFin: p.fechaFin ?? null,
        estado: (p.estado as PractitionerStatus) ?? 'ACTIVO',
        periodicidadEvaluacion: (p.periodicidadEvaluacion as EvaluationFrequency) ?? null,
        contactoEmergenciaNombre: p.contactoEmergenciaNombre ?? '',
        contactoEmergenciaTelefono: p.contactoEmergenciaTelefono ?? '',
        contactoEmergenciaParentesco: p.contactoEmergenciaParentesco ?? ''
      });
    } catch (e) {
      console.error('Error en patchValue:', e);
      this.errorMessage = 'Los datos llegaron pero no se pudieron mostrar.';
    }
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.saving.set(true);
    this.errorMessage = null;

    const raw = this.form.getRawValue();

    const payload: any = {
      usuarioId: raw.usuarioId,
      codigoAlumno: raw.codigoAlumno,
      tipoPractica: raw.tipoPractica,
      supervisorId: raw.supervisorId,
      universidadId: raw.institutionType === 'UNIVERSITY' ? raw.universidadId : null,
      institutoId: raw.institutionType === 'INSTITUTE' ? raw.institutoId : null,
      carreraId: raw.carreraId,
      codigoUniversitario: raw.codigoUniversitario,
      ciclo: raw.ciclo,
      fechaInicio: raw.fechaInicio,
      fechaFin: raw.fechaFin,
      estado: raw.estado,
      periodicidadEvaluacion: raw.periodicidadEvaluacion,
      contactoEmergenciaNombre: raw.contactoEmergenciaNombre,
      contactoEmergenciaTelefono: raw.contactoEmergenciaTelefono,
      contactoEmergenciaParentesco: raw.contactoEmergenciaParentesco
    };

    const request = this.isEditMode && this.practitionerId
      ? this.practitionerService.update(this.practitionerId, payload)
      : this.practitionerService.create(payload);

    request.subscribe({
      next: () => {
        this.saving.set(false);
        this.router.navigate(['/staff/practitioners']);
      },
      error: err => {
        console.error(err);
        this.saving.set(false);
        this.errorMessage = err?.error?.message || 'No se pudo guardar el practicante.';
      }
    });
  }

  userRolesLabel(u: UsuarioSummary): string {
    return u.roles.map(r => roleLabel(r)).join(' · ');
  }

  cancel(): void {
    this.router.navigate(['/staff/practitioners']);
  }

  hasError(field: string): boolean {
    const control = this.form.get(field);
    return !!control && control.invalid && (control.dirty || control.touched);
  }
}