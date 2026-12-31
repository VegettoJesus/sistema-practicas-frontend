import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { environment } from '@env';
import { PractitionerOption } from './objective.model';

@Injectable({ providedIn: 'root' })
export class PractitionersLookupService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/practicantes`;

  async list(): Promise<PractitionerOption[]> {
    const dtos = await firstValueFrom(this.http.get<any[]>(this.apiUrl));
    return dtos.map(d => ({
      id: d.id,
      name: d.nombreCompleto
        ?? `${d.nombre ?? ''} ${d.apellido ?? ''}`.trim()
        ?? 'Practicante',
      code: d.codigoAlumno ?? d.codigoUniversitario
    }));
  }
}