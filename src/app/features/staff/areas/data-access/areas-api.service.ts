import { Injectable, inject } from '@angular/core';
import { HttpClient, httpResource } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { environment } from '@env';
import { Area, AreaDTO, AreaPayload } from './area.model';
import { toAreaModel, toAreaDTO } from '../util/area.mapper';

@Injectable({ providedIn: 'root' })
export class AreasApiService {
  private http = inject(HttpClient);
  
  private apiUrl = `${environment.apiUrl}/areas`;

  readonly areasResource = httpResource<AreaDTO[]>(() => ({
    url: this.apiUrl
  }));

  async list(): Promise<Area[]> {
    const dtos = await firstValueFrom(this.http.get<AreaDTO[]>(this.apiUrl));
    return dtos.map(toAreaModel);
  }

  async getById(id: string): Promise<Area> {
    const dto = await firstValueFrom(this.http.get<AreaDTO>(`${this.apiUrl}/${id}`));
    return toAreaModel(dto);
  }

  async create(payload: AreaPayload): Promise<Area> {
    const dto = await firstValueFrom(
      this.http.post<AreaDTO>(this.apiUrl, toAreaDTO(payload))
    );
    return toAreaModel(dto);
  }

  async update(id: string, payload: AreaPayload): Promise<Area> {
    const dto = await firstValueFrom(
      this.http.put<AreaDTO>(`${this.apiUrl}/${id}`, toAreaDTO(payload))
    );
    return toAreaModel(dto);
  }

  async remove(id: string): Promise<void> {
    await firstValueFrom(this.http.delete<void>(`${this.apiUrl}/${id}`));
  }
}