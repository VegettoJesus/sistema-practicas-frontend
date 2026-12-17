import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { environment } from '@env';
import { Practitioner, PractitionerPayload } from './practitioner.model';

@Injectable({ providedIn: 'root' })
export class PractitionersApiService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/practicantes`;

  async list(): Promise<Practitioner[]> {
    return firstValueFrom(this.http.get<Practitioner[]>(this.apiUrl));
  }

  async getById(id: string): Promise<Practitioner> {
    return firstValueFrom(this.http.get<Practitioner>(`${this.apiUrl}/${id}`));
  }

  async create(payload: PractitionerPayload): Promise<Practitioner> {
    return firstValueFrom(this.http.post<Practitioner>(this.apiUrl, payload));
  }

  async update(id: string, payload: PractitionerPayload): Promise<Practitioner> {
    return firstValueFrom(this.http.put<Practitioner>(`${this.apiUrl}/${id}`, payload));
  }

  async remove(id: string): Promise<void> {
    await firstValueFrom(this.http.delete<void>(`${this.apiUrl}/${id}`));
  }

  async getRegistredUserIds(): Promise<string[]> {
    return firstValueFrom(this.http.get<string[]>(`${this.apiUrl}/usuario-ids`));
  }
}