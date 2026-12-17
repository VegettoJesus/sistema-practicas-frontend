import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';

import { environment } from '@env';
import { PractitionerPeriod, PractitionerPeriodDTO } from './practitioner-period.model';
import { toPractitionerPeriodModel } from '../util/practitioner-period.mapper';

@Injectable({ providedIn: 'root' })
export class PractitionerPeriodApiService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/practicante-periodos`;

  async listByPeriod(periodId: string): Promise<PractitionerPeriod[]> {
    const dtos = await firstValueFrom(
      this.http.get<PractitionerPeriodDTO[]>(`${this.apiUrl}/periodo/${periodId}`)
    );
    return dtos.map(toPractitionerPeriodModel);
  }

  async listByPractitioner(practitionerId: string): Promise<PractitionerPeriod[]> {
    const dtos = await firstValueFrom(
      this.http.get<PractitionerPeriodDTO[]>(`${this.apiUrl}/practicante/${practitionerId}`)
    );
    return dtos.map(toPractitionerPeriodModel);
  }

  async assign(practitionerId: string, periodId: string): Promise<PractitionerPeriod> {
    const dto = await firstValueFrom(
      this.http.post<PractitionerPeriodDTO>(this.apiUrl, {
        practicanteId: practitionerId,
        periodoId: periodId
      })
    );
    return toPractitionerPeriodModel(dto);
  }

  async unassign(id: string): Promise<void> {
    await firstValueFrom(this.http.delete<void>(`${this.apiUrl}/${id}`));
  }
}